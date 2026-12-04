import { needsUpfrontFee } from "./adminQueue";
import type { OrderStatus, PathType, PaymentPurpose } from "./enums";
import type { Sen } from "./money";

export interface PaymentDue {
  purpose: PaymentPurpose;
  title: string;
  amountSen: Sen;
}

/**
 * What the student should pay on an order right now, if anything. The order
 * page shows it and online checkout charges exactly it, so both always agree.
 * `feeSen` is the path's upfront fee (null when the path has none).
 */
export function paymentDue(
  order: { pathType: PathType; status: OrderStatus; feePaidAt: Date | null; shippingBalanceDue: boolean },
  owedSen: Sen,
  feeSen: Sen | null,
): PaymentDue | null {
  if (needsUpfrontFee(order) && !order.feePaidAt && (order.status === "submitted" || order.status === "sourcing") && feeSen) {
    return { purpose: "upfront_fee", title: "Pay the search fee to start", amountSen: owedSen || feeSen };
  }
  if (order.status === "awaiting_payment" && owedSen > 0) return { purpose: "order", title: "Pay for your order", amountSen: owedSen };
  if (order.shippingBalanceDue && owedSen > 0) return { purpose: "balance", title: "Pay the shipping balance", amountSen: owedSen };
  return null;
}
