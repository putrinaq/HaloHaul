# Payments

Students pay in two ways:

- **Online, through Stripe Checkout.** Card and online banking, whichever methods are switched on in the Stripe
  Dashboard. The order is marked paid automatically when Stripe confirms the money.
- **DuitNow transfer.** The student scans the QR, uploads a screenshot, and an admin confirms it on the Payments page.

Online payment only appears once both Stripe settings below are filled in. Without them the site offers DuitNow alone.

## How it works

1. On the order page, "Pay RM… online" asks the server to open a Checkout Session. The server works out the amount
   itself (`paymentDue` in `src/domain/paymentDue.ts`), so the browser can't change what gets charged.
2. The student pays on Stripe's page and comes back to `/api/stripe/return`, which records the payment and shows the
   order as paid.
3. Stripe also calls the webhook, `/api/stripe/webhook`. That records the payment too, so a student who closes the tab
   right after paying is still marked paid. Recording is idempotent (keyed on the PaymentIntent id), so the payment
   counts once however many times either route sees it.

Money that arrives for an order that no longer owes it (cancelled in the meantime, or paid twice) is still recorded,
and the order shows up under **Refunds due** on the admin Payments page.

## Setting up (test mode first)

1. In the Stripe Dashboard, switch to test mode (or create a sandbox) and copy the **secret key** (`sk_test_…`).
2. In `.env`:

   ```ini
   STRIPE_SECRET_KEY=sk_test_…
   ```

3. Forward webhooks to your machine with the Stripe CLI and copy the `whsec_…` it prints:

   ```sh
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

   ```ini
   STRIPE_WEBHOOK_SECRET=whsec_…
   ```

4. Restart `npm run dev`, open an order that's waiting for payment, and pay with card `4242 4242 4242 4242`, any future
   date and any CVC.

## Going live

1. **Use a restricted key, not the secret key.** Dashboard → Developers → API keys → Create restricted key, with:
   - Checkout Sessions: **Write**
   - everything else: None

   It starts with `rk_live_`. If someone gets hold of it, they can open payment pages and little else: no refunds,
   no payouts. If opening checkout fails with a permission error, the server log (`[stripe] checkout`) names the
   permission Stripe wants; add just that one.
2. **Add the webhook endpoint.** Dashboard → Developers → Webhooks → Add endpoint:
   - URL: `https://halohaul.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`

   Copy its signing secret (`whsec_…`).
3. On the VPS, add both to `/opt/halohaul/.env` and redeploy:

   ```ini
   STRIPE_SECRET_KEY=rk_live_…
   STRIPE_WEBHOOK_SECRET=whsec_…
   ```

4. **Branding.** Dashboard → Settings → Branding: upload `docs/brand/halohaul-icon-tile.png` as the icon and
   `docs/brand/halohaul-logo-black.png` as the logo, and set the brand colour to black. Checkout and receipts use them.
5. **Payment methods.** Dashboard → Settings → Payment methods decides what students see (cards, FPX, GrabPay…).
   No code change is needed to switch one on or off.

Never commit a Stripe key, and never paste a live secret key anywhere it could be logged. If one leaks, roll it in the
Dashboard (Developers → API keys → Roll key).

## Refunds

A Stripe payment is refunded in the Stripe Dashboard (Payments → the payment → Refund). Then record it on the order as
usual with "Issue refund/credit", so the order's balance matches. In the Dashboard, search for the order number: each
payment's description is "HaloHaul order #123 (…)".

## Touch 'n Go and PayPal

The "custom payment methods" in the Stripe Dashboard only *list* those options; Stripe doesn't move the money for them.
They need their own merchant accounts and integrations, to be added later.
