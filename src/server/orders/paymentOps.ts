import "server-only";
import { eq } from "drizzle-orm";
import { orders, payments } from "../../db/schema";
import type { Db } from "../../db/types";
import type { PaymentMethod, PaymentPurpose } from "../../domain/enums";
import { upfrontFee } from "../../domain/fees";
import { formatMyr } from "../../domain/money";
import { getSettings } from "../data/catalog";
import { UserError } from "../errors";
import { lockOrder, moveOrder, noteOnOrder, orderBalance, postLedger, upfrontFeeCharged, type ActorRef, type OrderRow } from "./core";

// What confirmed money does to an order, whoever confirmed it: an admin
// checking a DuitNow proof, or a payment gateway saying the money arrived.

export async function postPayment(tx: Db, order: OrderRow, paymentId: string, amountSen: number, actorId: string | null) {
  await postLedger(tx, order, [{ type: "payment", amountSen: -amountSen, reference: `payment:${paymentId}` }], actorId);
}

/** Fee orders created before fees were posted at submission get their charge now. */
export async function ensureFeeCharged(tx: Db, order: OrderRow, actorId: string | null) {
  const fee = upfrontFee(order.pathType, await getSettings(tx));
  if (!fee || (await upfrontFeeCharged(tx, order.id)) > 0) return;
  await postLedger(tx, order, [{ type: fee.type, amountSen: fee.amountSen, reference: "upfront fee" }], actorId);
}

/** What confirming money does to the order, by what it was for. */
export async function afterPaymentConfirmed(tx: Db, order: OrderRow, purpose: PaymentPurpose, actor: ActorRef) {
  if (purpose === "upfront_fee") {
    if (!order.feePaidAt) await tx.update(orders).set({ feePaidAt: new Date() }).where(eq(orders.id, order.id));
    return;
  }
  const balance = await orderBalance(tx, order.id);
  if (purpose === "order" && order.status === "awaiting_payment" && balance.owedSen === 0) {
    await moveOrder(tx, order, "paid", actor, { note: "Payment confirmed" });
  }
  if (purpose === "balance" && order.shippingBalanceDue && balance.owedSen === 0) {
    await tx.update(orders).set({ shippingBalanceDue: false }).where(eq(orders.id, order.id));
    await noteOnOrder(tx, order, actor.id, "Shipping balance settled");
  }
}

const GATEWAY_LABELS: Partial<Record<PaymentMethod, string>> = { stripe: "online (Stripe)", fiuu: "online (Fiuu)" };

export type GatewayResult = "recorded" | "duplicate";

/**
 * Money a payment gateway says arrived. Safe to call any number of times for
 * the same `providerTranId` (webhook retries, the return page): only the first
 * call records anything. The amount is what was actually charged, so if the
 * order no longer owes it (cancelled meanwhile, paid twice) the overpayment
 * shows up under "Refunds due".
 */
export async function recordGatewayPayment(
  db: Db,
  input: {
    method: "stripe" | "fiuu";
    orderId: number;
    customerId: string;
    purpose: PaymentPurpose;
    amountSen: number;
    providerTranId: string;
    rawPayload: unknown;
  },
): Promise<GatewayResult> {
  return db.transaction(async (tx) => {
    const order = await lockOrder(tx, input.orderId);
    if (order.customerId !== input.customerId) throw new UserError(`Payment ${input.providerTranId} names order ${order.id}, which belongs to someone else.`);
    const now = new Date();
    const [p] = await tx
      .insert(payments)
      .values({
        orderId: order.id,
        method: input.method,
        purpose: input.purpose,
        amountSen: input.amountSen,
        providerTranId: input.providerTranId,
        status: "confirmed",
        confirmedAt: now,
        rawPayload: input.rawPayload,
      })
      .onConflictDoNothing({ target: payments.providerTranId })
      .returning({ id: payments.id });
    if (!p) return "duplicate";

    const system: ActorRef = { id: null, kind: "system" };
    if (input.purpose === "upfront_fee") await ensureFeeCharged(tx, order, null);
    await postPayment(tx, order, p.id, input.amountSen, null);
    await noteOnOrder(tx, order, null, `Paid ${formatMyr(input.amountSen)} ${GATEWAY_LABELS[input.method] ?? "online"}`);
    await afterPaymentConfirmed(tx, order, input.purpose, system);
    if ((await orderBalance(tx, order.id)).creditSen > 0) {
      await tx.update(orders).set({ shippingRefundDue: true }).where(eq(orders.id, order.id));
    }
    return "recorded";
  });
}
