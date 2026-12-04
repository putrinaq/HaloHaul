import "server-only";
import { and, eq } from "drizzle-orm";
import Stripe from "stripe";
import { z } from "zod";
import { orders, payments, users } from "../db/schema";
import type { Db } from "../db/types";
import { PAYMENT_PURPOSES, type PaymentPurpose } from "../domain/enums";
import { upfrontFee } from "../domain/fees";
import { formatMyr } from "../domain/money";
import { paymentDue } from "../domain/paymentDue";
import { getSettings } from "./data/catalog";
import { env } from "./env";
import { UserError } from "./errors";
import { orderBalance } from "./orders/core";
import { recordGatewayPayment, type GatewayResult } from "./orders/paymentOps";

// Online payment through Stripe Checkout (docs/PAYMENTS.md). The student is
// sent to Stripe's page for exactly what the order owes; the money counts once
// Stripe says so, via the webhook or the return URL, whichever comes first.

/** Stripe's smallest charge in MYR. */
export const MIN_CHARGE_SEN = 200;
/** Tags our sessions in the Dashboard, to tell them apart from Payment Links etc. */
const INTEGRATION_ID = "halohaul-order-payment-wqkfzrnt";
const SESSION_MINUTES = 30;

let client: Stripe | null | undefined;

/** Null until STRIPE_SECRET_KEY is set; then orders offer online payment. */
export function stripeClient(): Stripe | null {
  if (client !== undefined) return client;
  const key = env().STRIPE_SECRET_KEY;
  client = key ? new Stripe(key, { appInfo: { name: "HaloHaul" } }) : null;
  return client;
}

export function onlinePaymentsEnabled(): boolean {
  return stripeClient() !== null && !!env().STRIPE_WEBHOOK_SECRET;
}

/** Opens a Checkout Session for what the student's order owes now; returns Stripe's URL. */
export async function startCheckout(db: Db, userId: string, input: { orderId: number; purpose: PaymentPurpose }): Promise<string> {
  const stripe = stripeClient();
  if (!stripe || !onlinePaymentsEnabled()) throw new UserError("Online payment isn't available right now. Please pay by DuitNow.");

  const [row] = await db
    .select({ order: orders, email: users.email })
    .from(orders)
    .innerJoin(users, eq(users.id, orders.customerId))
    .where(and(eq(orders.id, input.orderId), eq(orders.customerId, userId)));
  if (!row) throw new UserError("That order wasn't found.");
  const { order } = row;
  const [balance, settings] = await Promise.all([orderBalance(db, order.id), getSettings(db)]);
  const due = paymentDue(order, balance.owedSen, upfrontFee(order.pathType, settings)?.amountSen ?? null);
  if (!due || due.purpose !== input.purpose) throw new UserError("There's nothing to pay here right now. Refresh the page.");
  if (due.amountSen < MIN_CHARGE_SEN) throw new UserError(`Card payments start at ${formatMyr(MIN_CHARGE_SEN)}. Please pay this by DuitNow.`);
  const [proof] = await db
    .select({ id: payments.id })
    .from(payments)
    .where(and(eq(payments.orderId, order.id), eq(payments.purpose, due.purpose), eq(payments.status, "pending")));
  if (proof) throw new UserError("We're already checking a payment proof for this. You'll see the update here.");

  const metadata = { orderId: String(order.id), customerId: userId, purpose: due.purpose };
  const appUrl = env().APP_URL.replace(/\/$/, "");
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: { currency: "myr", unit_amount: due.amountSen, product_data: { name: `HaloHaul order #${order.id}: ${due.title.toLowerCase()}` } },
        },
      ],
      client_reference_id: String(order.id),
      customer_email: row.email,
      metadata,
      payment_intent_data: { metadata, description: `HaloHaul order #${order.id} (${due.purpose})` },
      success_url: `${appUrl}/api/stripe/return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/orders/${order.id}`,
      expires_at: Math.floor(Date.now() / 1000) + SESSION_MINUTES * 60,
      integration_identifier: INTEGRATION_ID,
    });
    if (!session.url) throw new Error(`Checkout Session ${session.id} has no URL`);
    return session.url;
  } catch (e) {
    console.error("[stripe] checkout", e);
    throw new UserError("We couldn't open the payment page. Try again in a moment, or pay by DuitNow.");
  }
}

const sessionMetadata = z.object({
  orderId: z.coerce.number().int().positive(),
  customerId: z.string().min(1),
  purpose: z.enum(PAYMENT_PURPOSES),
});

export type FulfilResult = GatewayResult | "unpaid" | "not_ours";

/**
 * Records a completed Checkout Session's money against its order. Idempotent,
 * so the webhook and the return URL can both call it for the same session.
 */
export async function fulfilSession(db: Db, session: Stripe.Checkout.Session): Promise<{ result: FulfilResult; orderId: number | null }> {
  const meta = sessionMetadata.safeParse(session.metadata ?? {});
  // Sessions we didn't create (a Payment Link, the Dashboard) aren't tied to an order.
  if (!meta.success || session.currency !== "myr" || session.amount_total === null) return { result: "not_ours", orderId: null };
  const { orderId, customerId, purpose } = meta.data;
  if (session.payment_status !== "paid") return { result: "unpaid", orderId };
  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);
  const result = await recordGatewayPayment(db, {
    method: "stripe",
    orderId,
    customerId,
    purpose,
    amountSen: session.amount_total,
    // The PaymentIntent is what the Dashboard shows (and refunds); every payment-mode session has one.
    providerTranId: paymentIntent ?? session.id,
    rawPayload: { sessionId: session.id, paymentIntent, amountTotal: session.amount_total, currency: session.currency, livemode: session.livemode },
  });
  return { result, orderId };
}

/** Verifies a webhook delivery's signature; null if it isn't from Stripe. */
export function verifyEvent(raw: string, signature: string | null): Stripe.Event | null {
  const stripe = stripeClient();
  const secret = env().STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret || !signature) return null;
  try {
    return stripe.webhooks.constructEvent(raw, signature, secret);
  } catch {
    return null;
  }
}

/** The events that move money onto an order. Everything else is acknowledged and ignored. */
export async function handleEvent(db: Db, event: Stripe.Event): Promise<FulfilResult | "ignored"> {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      return (await fulfilSession(db, event.data.object)).result;
    case "checkout.session.async_payment_failed":
      // Nothing was recorded for it, so there's nothing to undo; the order still shows what's due.
      return "unpaid";
    default:
      return "ignored";
  }
}
