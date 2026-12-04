import { getDb } from "@/db/client";
import { UserError } from "@/server/errors";
import { handleEvent, onlinePaymentsEnabled, verifyEvent } from "@/server/stripe";

// Stripe calls this when a Checkout payment completes (or an async one settles).
// A 2xx means "handled"; anything else and Stripe retries for up to 3 days, so
// only errors worth retrying (the database being down) return 500.

const MAX_BODY = 1024 * 1024;

export async function POST(req: Request) {
  if (!onlinePaymentsEnabled()) return new Response("Not found", { status: 404 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return new Response("Too large", { status: 413 });
  // The signature covers the exact bytes, so read the raw text, not JSON.
  const event = verifyEvent(await req.text(), req.headers.get("stripe-signature"));
  if (!event) return new Response("Bad signature", { status: 400 });

  try {
    const result = await handleEvent(getDb(), event);
    return Response.json({ received: true, result });
  } catch (e) {
    if (e instanceof UserError) {
      // A session whose metadata doesn't match our records: retrying won't fix it.
      console.error(`[stripe] ${event.id}: ${e.message}`);
      return Response.json({ received: true, result: "rejected" });
    }
    throw e;
  }
}
