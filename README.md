# TableTap — QR Restaurant Ordering

A React + TypeScript restaurant ordering starter with a customer menu, cart, staff workspaces, Supabase schema, and Razorpay payment Edge Function scaffolding.

## Payment methods (India)

The application uses **Razorpay Standard Checkout**. The payment methods shown to customers are controlled by Razorpay and the merchant's activated account configuration. This can include UPI (including supported UPI apps such as Google Pay and PhonePe), cards, netbanking and wallets such as Paytm when enabled/available. It is not technically possible to promise every Indian payment method or force a specific UPI app to appear: availability depends on Razorpay, merchant activation, bank/app support, transaction limits and current checkout rules. Do not collect UPI PINs or card details in this app.

## Current implementation status

- Customer menu, category filtering, cart and responsive UI: implemented.
- Staff/admin/kitchen/floor workspace shell and live order subscription: implemented as an initial interface.
- Supabase relational schema, indexes, RLS baseline and realtime publication: included.
- Razorpay order creation, signature verification and webhook starter functions: included.
- QR code generation/download UI, full admin CRUD, waiter workflows, analytics, receipt printing, inventory deduction, and comprehensive automated tests: not yet implemented.
- Production safety review is mandatory before taking real payments. The Edge Functions are an integration scaffold, not a certified production payment system.

## Run locally

1. Install Node.js 20+.
2. Copy `.env.example` to `.env` and fill Supabase project URL and anon key.
3. Run `npm install`, then `npm run dev`.
4. The customer page uses a clearly labelled local demo menu until Supabase is configured.
5. The `/admin`, `/kitchen`, and `/staff` pages are staff workspace shells; secure sign-in and full role-specific CRUD still need completion.

## Supabase setup

1. Create a Supabase project owned by the restaurant owner.
2. Apply `supabase/migrations/0001_initial_schema.sql`.
3. Add menu images to a private/public Storage bucket with a deliberate policy.
4. Configure staff accounts in Supabase Auth and assign roles in `staff_profiles`.
5. Deploy Edge Functions and set server-side secrets:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
   - Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to functions.
6. Configure Razorpay webhook URL to the deployed `razorpay-webhook` function and subscribe to `payment.captured` (also configure failure/refund events when implemented).
7. Test only with Razorpay test credentials until the full test suite and reconciliation process are completed.

## QR codes

A QR URL can be generated per table in the form `https://YOUR_DOMAIN/menu?table=5`. In this starter the root route reads `?table=`. Before production, add a server-issued opaque QR token (not a guessable table number) and validate it server-side. Do not rely on `table_number` alone as authorization.

## Important production work still required

- Implement an atomic `open_or_get_active_session` database RPC with row locking. Current function has a unique partial index, but the sample Edge Function can return a conflict when two first scans race; do not deploy it unchanged.
- Bind customer session to a random signed/hashed capability and require it for order lookup; never expose session or payment records through public table reads.
- Make order + payment creation transactional via a database RPC/outbox pattern. Reconcile Razorpay order creation if DB writes fail.
- Verify webhook events idempotently using a `webhook_events` table with unique event IDs; reconcile `payment.authorized` / `payment.captured`, failures and refunds. Verify captured status from Razorpay API.
- Fix race safety around payment status updates and use database transactions for order/payment status transitions.
- Add strict staff auth guards and role-specific RLS for each route and action. Current staff UI does not yet implement login.
- Restrict CORS to deployed app origin; add rate limiting, abuse protection and input validation.
- Add menu customisation price snapshots, taxes, discounts and invoice numbering.
- Implement admin menu/table/QR management, kitchen item-level readiness, waiter service, receipts, analytics, exports, inventory deduction and audit logging.
- Add tests for duplicate submits, concurrent scans, payment retries, webhook replay, payment reconciliation and permission boundaries.
- Set up backups, monitoring, owner-controlled billing and documented incident/refund procedures.

## Deployment

- Deploy frontend to Vercel; add the two `VITE_` variables.
- Deploy Supabase Edge Functions and set secrets using Supabase secrets management.
- Never place service-role keys, Razorpay secret or webhook secret in frontend environment variables or source control.
- Use the restaurant owner's accounts for Supabase, Razorpay and hosting, with developer access delegated.
