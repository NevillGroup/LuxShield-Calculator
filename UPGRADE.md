# LuxShield v2 — multi-film upgrade
Replace these six existing files in GitHub (retain the public folder):
- pricing.mjs
- pricing.test.mjs
- server.mjs
- public/index.html
- public/style.css
- public/app.js

No environment changes needed. Existing Stripe credentials remain in Render, never in GitHub. The server retains fulfilment metadata on both Stripe objects and allows images from the Squarespace CDN.

## Rates (GBP)
Mirror: 29/m², 35/m (1220 mm), 40/m (1524 mm).
Frosted: 20.49/m², provisional roll prices 25.00/m and 31.23/m.
Safety: 24.59/m², provisional roll prices 30.00/m and 37.48/m.
Reeded: 53.27/m², provisional roll prices 64.99/m and 81.18/m.
Confirm provisional rates before going live: calculated by multiplying the supplied m² price by roll width in metres, rounded to the penny. Mirror unchanged. Delivery 9.50.

The original minimum applies across total cut-to-size area, not per film. If the cuts total under 1m², the minimum is 1m² at the area-weighted average of the selected film rates. Roll and kit purchases do not contribute to cut area. Same width and length limits and quantity caps. No automatic rotation.

The interface uses the LuxShield name as a typographic wordmark (not an exact logo asset), a monochrome layout and public product images from your own website; the Reeded swatch is illustrative, not a product photograph.

## Product links for Squarespace
After Render has redeployed and all four products are confirmed, use buttons on your product pages pointing at:
- https://luxshield-calculator.onrender.com/?film=mirror
- https://luxshield-calculator.onrender.com/?film=frosted
- https://luxshield-calculator.onrender.com/?film=safety
- https://luxshield-calculator.onrender.com/?film=reeded
These open the correct film within the same basket, in the same tab. Keep native checkout separate until ready for full migration.

## Test before launch
Run npm test (14 checks); verify each product's rate, 1m² minimum, mixed film basket, £9.50 shipping, film-specific URL, mobile UI and roll rates. Complete a new Stripe sandbox test and confirm fulfilment metadata includes the correct film names and sizes. The patch was not deployed to GitHub or Render by the assistant.

## V2.1 — Official LuxShield red and logo
The header uses the official white LuxShield logo asset served by the existing Squarespace site, and the exact bright red sampled from its shop buttons (#FC1D1D). Darker #B90808 is used for white-text checkout buttons to improve contrast; outlines and selection highlights retain the brand red. No payment, pricing or product changes. If V2 is already deployed, replace only public/index.html and public/style.css. The existing V2 server CSP permits the Squarespace image CDN.

## V2.2 — Supplied official logo
Uses the exact user-supplied WebP file, included locally at public/luxshield-logo.webp. If V2.1 is deployed, replace server.mjs and public/index.html, and add public/luxshield-logo.webp. No other changes.
