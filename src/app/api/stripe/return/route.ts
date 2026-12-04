import { getDb } from "@/db/client";
import { env } from "@/server/env";
import { UserError } from "@/server/errors";
import { fulfilSession, stripeClient } from "@/server/stripe";

// Where Stripe Checkout sends the student after paying. The webhook records
// the payment too; doing it here as well (idempotently) means the order page
// already shows "paid" when they land on it, instead of a moment later.

export async function GET(req: Request) {
  // Behind the proxy req.url can carry the internal host; APP_URL is the public one.
  const to = (path: string) => Response.redirect(new URL(path, env().APP_URL), 303);
  const sessionId = new URL(req.url).searchParams.get("session_id") ?? "";
  const stripe = stripeClient();
  if (!stripe || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return to("/orders");

  let orderId: number | null = null;
  let paid = false;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    orderId = Number(session.client_reference_id) || null;
    const r = await fulfilSession(getDb(), session);
    paid = r.result === "recorded" || r.result === "duplicate";
  } catch (e) {
    // The webhook still records it; the page just says "processing" until then.
    if (!(e instanceof UserError)) console.error("[stripe] return", e);
  }
  return to(orderId ? `/orders/${orderId}?payment=${paid ? "paid" : "processing"}` : "/orders");
}
