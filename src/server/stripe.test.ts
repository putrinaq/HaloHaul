// Online payment through Stripe Checkout, on a real (in-process) Postgres:
// opening checkout for what's owed, recording a paid session exactly once
// (webhook and return URL both call it), and the webhook signature check.
// Stripe's API is never called: `create` is stubbed and events are signed locally.
import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ledgerEntries, orders, orderStatusHistory, payments, users } from "../db/schema";
import { createTestDb, publishedVersionId, type TestDb } from "../db/testing";
import { upfrontFee } from "../domain/fees";
import { balanceOf } from "../domain/ledger";
import { paymentDue } from "../domain/paymentDue";
import { getSettings } from "./data/catalog";
import { UserError } from "./errors";
import { fulfilSession, handleEvent, startCheckout, stripeClient, verifyEvent } from "./stripe";

const WEBHOOK_SECRET = "whsec_test_secret_for_unit_tests";
vi.stubEnv("DATABASE_URL", "postgres://unused@localhost/unused");
vi.stubEnv("APP_URL", "https://halohaul.test");
vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32));
vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_unit_tests_never_call_stripe");
vi.stubEnv("STRIPE_WEBHOOK_SECRET", WEBHOOK_SECRET);

const STUDENT = "studentUserId01";
const OTHER = "otherUserId0002";

let db: TestDb;
let close: () => Promise<void>;
let topVersion: string;

type NewOrder = typeof orders.$inferInsert;

/** An order with `charges` already on its ledger. */
async function addOrder(over: Partial<NewOrder> = {}, charges: number[] = []) {
  const [o] = await db
    .insert(orders)
    .values({
      customerId: STUDENT,
      itemName: "Canvas sneakers",
      pathType: "url",
      platform: "taobao",
      productUrl: "https://item.taobao.com/item.htm?id=1",
      categoryVersionId: topVersion,
      shippingMode: "air",
      status: "awaiting_payment",
      ...over,
    })
    .returning({ id: orders.id, status: orders.status });
  await db.insert(orderStatusHistory).values({ orderId: o.id, toStatus: o.status });
  if (charges.length) {
    await db.insert(ledgerEntries).values(charges.map((amountSen) => ({ orderId: o.id, customerId: STUDENT, type: "item_payment" as const, amountSen, reference: "test" })));
  }
  return o.id;
}

const orderRow = async (id: number) => (await db.select().from(orders).where(eq(orders.id, id)))[0];
const balance = async (id: number) => balanceOf(await db.select().from(ledgerEntries).where(eq(ledgerEntries.orderId, id)));
const paymentsOf = (id: number) => db.select().from(payments).where(eq(payments.orderId, id));

let seq = 0;
function session(orderId: number, over: Partial<Stripe.Checkout.Session> = {}): Stripe.Checkout.Session {
  seq += 1;
  return {
    id: `cs_test_${seq}`,
    object: "checkout.session",
    currency: "myr",
    amount_total: 5000,
    payment_status: "paid",
    payment_intent: `pi_test_${seq}`,
    livemode: false,
    client_reference_id: String(orderId),
    metadata: { orderId: String(orderId), customerId: STUDENT, purpose: "order" },
    ...over,
  } as Stripe.Checkout.Session;
}

beforeAll(async () => {
  const t = await createTestDb();
  db = t.db;
  close = () => t.client.close();
  topVersion = await publishedVersionId(db, "clothing_top");
  await db.insert(users).values([
    { id: STUDENT, name: "Student", email: "s@example.com" },
    { id: OTHER, name: "Other", email: "o@example.com" },
  ]);
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await close();
});

describe("paymentDue", () => {
  const base = { pathType: "url" as const, status: "awaiting_payment" as const, feePaidAt: null, shippingBalanceDue: false };
  it("asks for what the order owes, by what it's for", () => {
    expect(paymentDue(base, 5000, null)).toMatchObject({ purpose: "order", amountSen: 5000 });
    expect(paymentDue({ ...base, status: "paid" }, 0, null)).toBeNull();
    expect(paymentDue({ ...base, status: "at_warehouse", shippingBalanceDue: true }, 800, null)).toMatchObject({ purpose: "balance", amountSen: 800 });
    expect(paymentDue({ ...base, pathType: "reverse_search", status: "submitted" }, 0, 1000)).toMatchObject({ purpose: "upfront_fee", amountSen: 1000 });
    expect(paymentDue({ ...base, pathType: "reverse_search", status: "submitted", feePaidAt: new Date() }, 0, 1000)).toBeNull();
  });
});

describe("startCheckout", () => {
  it("charges exactly what the server says is owed, tagged with the order", async () => {
    const id = await addOrder({}, [4200, 800]);
    const create = vi
      .spyOn(stripeClient()!.checkout.sessions, "create")
      .mockResolvedValue({ id: "cs_test_x", url: "https://checkout.stripe.com/c/pay/cs_test_x" } as never);
    await expect(startCheckout(db, STUDENT, { orderId: id, purpose: "order" })).resolves.toBe("https://checkout.stripe.com/c/pay/cs_test_x");
    const params = create.mock.calls[0][0]!;
    expect(params.line_items?.[0].price_data).toMatchObject({ currency: "myr", unit_amount: 5000 });
    expect(params.metadata).toEqual({ orderId: String(id), customerId: STUDENT, purpose: "order" });
    expect(params.customer_email).toBe("s@example.com");
    expect(params.success_url).toBe("https://halohaul.test/api/stripe/return?session_id={CHECKOUT_SESSION_ID}");
    expect(params).not.toHaveProperty("payment_method_types");
    create.mockRestore();
  });

  it("refuses someone else's order, the wrong purpose, tiny amounts and a proof already waiting", async () => {
    const create = vi.spyOn(stripeClient()!.checkout.sessions, "create");
    const id = await addOrder({}, [5000]);
    await expect(startCheckout(db, OTHER, { orderId: id, purpose: "order" })).rejects.toThrow("wasn't found");
    await expect(startCheckout(db, STUDENT, { orderId: id, purpose: "balance" })).rejects.toThrow("nothing to pay");
    const tiny = await addOrder({}, [150]);
    await expect(startCheckout(db, STUDENT, { orderId: tiny, purpose: "order" })).rejects.toThrow("start at");
    await db.insert(payments).values({ orderId: id, method: "duitnow_manual", purpose: "order", amountSen: 5000, proofPhotoKey: "photos/x.webp" });
    await expect(startCheckout(db, STUDENT, { orderId: id, purpose: "order" })).rejects.toThrow("already checking");
    expect(create).not.toHaveBeenCalled();
    create.mockRestore();
  });
});

describe("fulfilSession", () => {
  it("records the payment once and marks the order paid", async () => {
    const id = await addOrder({}, [5000]);
    const s = session(id);
    await expect(fulfilSession(db, s)).resolves.toEqual({ result: "recorded", orderId: id });
    await expect(fulfilSession(db, s)).resolves.toEqual({ result: "duplicate", orderId: id });

    expect((await orderRow(id)).status).toBe("paid");
    expect((await balance(id)).owedSen).toBe(0);
    const [p] = await paymentsOf(id);
    expect(p).toMatchObject({ method: "stripe", status: "confirmed", amountSen: 5000, providerTranId: s.payment_intent });
    expect(await paymentsOf(id)).toHaveLength(1);
  });

  it("pays the upfront search fee and starts the search", async () => {
    const id = await addOrder({ pathType: "reverse_search", productUrl: null, conditionPreference: "either", status: "submitted" });
    const fee = upfrontFee("reverse_search", await getSettings(db))!.amountSen;
    const result = await fulfilSession(db, session(id, { amount_total: fee, metadata: { orderId: String(id), customerId: STUDENT, purpose: "upfront_fee" } }));
    expect(result.result).toBe("recorded");
    const o = await orderRow(id);
    expect(o.feePaidAt).not.toBeNull();
    expect(o.status).toBe("submitted");
    expect(await balance(id)).toMatchObject({ owedSen: 0, creditSen: 0 });
    expect(o.shippingRefundDue).toBe(false);
  });

  it("flags a refund when the money arrives after the order was cancelled", async () => {
    const id = await addOrder({ status: "cancelled" });
    await fulfilSession(db, session(id));
    const o = await orderRow(id);
    expect(o.status).toBe("cancelled");
    expect(o.shippingRefundDue).toBe(true);
    expect((await balance(id)).creditSen).toBe(5000);
  });

  it("ignores unpaid sessions and ones we didn't create", async () => {
    const id = await addOrder({}, [5000]);
    await expect(fulfilSession(db, session(id, { payment_status: "unpaid" }))).resolves.toEqual({ result: "unpaid", orderId: id });
    await expect(fulfilSession(db, session(id, { metadata: {} }))).resolves.toMatchObject({ result: "not_ours" });
    await expect(fulfilSession(db, session(id, { currency: "usd" }))).resolves.toMatchObject({ result: "not_ours" });
    expect(await paymentsOf(id)).toHaveLength(0);
  });

  it("refuses a session that names someone else's order, recording nothing", async () => {
    const id = await addOrder({}, [5000]);
    const s = session(id, { metadata: { orderId: String(id), customerId: OTHER, purpose: "order" } });
    await expect(fulfilSession(db, s)).rejects.toBeInstanceOf(UserError);
    expect(await paymentsOf(id)).toHaveLength(0);
  });

  it("is safe when two deliveries race", async () => {
    const id = await addOrder({}, [5000]);
    const s = session(id);
    const results = await Promise.all([fulfilSession(db, s), fulfilSession(db, s)]);
    expect(results.map((r) => r.result).sort()).toEqual(["duplicate", "recorded"]);
    expect(await paymentsOf(id)).toHaveLength(1);
  });
});

describe("the webhook", () => {
  const signed = (event: object) => {
    const payload = JSON.stringify(event);
    return { payload, header: stripeClient()!.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET }) };
  };

  it("accepts only events signed with our secret", async () => {
    const id = await addOrder({}, [5000]);
    const { payload, header } = signed({ id: "evt_1", object: "event", type: "checkout.session.completed", data: { object: session(id) } });
    expect(verifyEvent(payload, header)?.id).toBe("evt_1");
    expect(verifyEvent(payload.replace("5000", "1"), header)).toBeNull();
    expect(verifyEvent(payload, null)).toBeNull();
    const forged = stripeClient()!.webhooks.generateTestHeaderString({ payload, secret: "whsec_someone_else" });
    expect(verifyEvent(payload, forged)).toBeNull();
  });

  it("records completed and async-succeeded sessions, and ignores other events", async () => {
    const id = await addOrder({}, [5000]);
    const s = session(id);
    const { payload, header } = signed({ id: "evt_2", object: "event", type: "checkout.session.async_payment_succeeded", data: { object: s } });
    await expect(handleEvent(db, verifyEvent(payload, header)!)).resolves.toBe("recorded");
    expect((await orderRow(id)).status).toBe("paid");
    await expect(handleEvent(db, { id: "evt_3", type: "customer.created", data: { object: {} } } as Stripe.Event)).resolves.toBe("ignored");
  });
});
