# LuxShield cut-to-size pilot

This is a standalone Node.js 22+ shopping application designed to link from your Squarespace Core site. It is not an extension of the Squarespace native basket. It includes Mirror Solar Film (cut and roll) and the Installation Starter Kit in a single Stripe basket. Other Squarespace products are not automatically imported. Do not present the pilot and existing store as one basket; migrate other SKUs before making it your sole shop.

## Pricing and assumptions
- Mirror cut-to-size: £29/m² provisional flat rate. Confirm margin and wastage before launch.
- Width 1–1,524 mm, length 1–30,000 mm; width cannot rotate automatically. Exact submitted dimensions, no trimming allowance or cutting surcharge.
- £29 minimum across all cut-to-size lines combined, separate from roll/kit purchases. If the minimum applies to the entire mixed basket instead, change pricing.mjs and tests.
- Line amounts are rounded to the nearest penny; extremely small lines have a 1p floor to retain a distinct Stripe line. The minimum adjustment is shown separately.
- Roll widths: 1,220 mm (£35/m) and 1,524 mm (£40/m), whole metres up to 30 per roll.
- Kit £27. Assumes displayed prices are final consumer prices including VAT if applicable; no separate VAT calculation or invoice VAT breakdown is implemented. Confirm with your accountant before launch.
- Maximum 100 pieces per line, 50 lines per basket, total < £100,000. These are implementation guardrails.
- Shipping: UK only, £9.50 per order (950 pence), default. Keep frontend, server and deployment settings in sync if changing this amount. Check whether your 30m rolls need special delivery.

## Local preview
Install Node 22 or newer. In the unzipped directory run:
    npm test
    npm start
Open http://localhost:3000. No dependencies or payment credentials needed to preview. Checkout is intentionally disabled server-side until Stripe is configured.

## Deploy
1. Deploy this folder to a managed Node hosting service with HTTPS (e.g. Render or Railway), using start command npm start. Hosting is separate from Squarespace. Use a stable URL such as shop.luxshield.co.uk; configure its DNS using the host and Squarespace domain instructions.
2. In the hosting dashboard set environment variables:
   - PUBLIC_URL=https://YOUR-ACTUAL-HOST (no trailing slash)
   - STRIPE_SECRET_KEY=your Stripe test secret key (never expose in HTML, Git, email or Squarespace code injection)
   - SHIPPING_PENCE=950
   - PORT assigned by hosting provider (defaults to 3000)
3. Use your own standalone Stripe account. Do not assume your Squarespace payment connection exposes its credentials. Configure business details, branding, payment receipts and shipping/tax obligations in Stripe. Checkout creates real Stripe sessions if a live secret key is supplied.
4. On Squarespace, edit the Mirror Solar Film product page and add a clear button/link to the deployed HTTPS URL: "Order cut to size or by the metre". Add the same link on homepage product cards and FAQ. Use a normal top-level link, not an iframe: the hosted Stripe payment page must be able to navigate normally. Keep native purchase controls for other products until they're migrated.
5. Test with Stripe test mode before going live. Use Stripe's documented test payment methods; never enter real card data in test mode.
6. After approving the pilot, update the server/catalog and UI for every additional film and accessory, then replace native Squarespace purchasing controls to create one unified basket. Update FAQ and delivery details.

## Order fulfilment
Open Stripe Dashboard > Payments, verify payment succeeded, then open the associated Checkout Session and review line-item descriptions. Each cut records width × length in mm, pieces and suitable roll width. Each roll records width and length. Stripe line quantity is 1 because line price is the rounded full charge; the actual number of pieces is in its description. The minimum adjustment is a separate line and does not represent material. Do not cut based on the browser success page. This starter uses manual fulfilment from verified Stripe payments; there is no automated order email, stock deduction, cutting-sheet export or Squarespace Orders API sync. Enable Stripe payment receipts in your account. Automating fulfilment needs a verified webhook, durable order database and idempotent fulfilment.

## Production checklist
- Confirm rate, VAT, delivery, stock, cutting tolerances and refund/cancellation terms.
- Test matching quote and checkout totals, 1m² minimum, boundary sizes, multiple cuts, mixed items, cancellation, payment failure and duplicate clicks.
- Review Stripe line details and shipping address in Dashboard.
- Configure host-side rate limits and monitoring. Built-in IP rate limiter is basic and may group users behind a proxy; configure secure trusted proxy handling with your host. No inventory reservations or automated order deduplication.
- Verify keyboard/mobile layout and links on a duplicate Squarespace page.
- Switch to live secret only after successful end-to-end test payments and fulfilment checks. No live deployment or Stripe payment was performed when creating this package.

## Files
- pricing.mjs: shared authoritative pricing/validation, server recalculates from item data; client-supplied prices ignored.
- server.mjs: static web server + Stripe Checkout session creation.
- public/: responsive browser UI.
- pricing.test.mjs: automated calculation/boundary tests.
- package.json: commands.
