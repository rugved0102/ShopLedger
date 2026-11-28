# ShopLedger

## Stack

- Node.js application using CommonJS modules.
- Express 4 serves the static browser app from `public/` and mounts the API routers.
- `body-parser` parses JSON request bodies.
- Application data is read from and written to `data/db.json` by `lib/store.js`.
- Browser UI files are `public/index.html`, `public/js/app.js`, and `public/css/style.css`.

## Module map

- `routes/customers.js` — customer and settlement API routes.
- `routes/orders.js` — order listing, lookup, placement, and cancellation routes.
- `routes/products.js` — product listing and active coupon routes.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export routes.
- `lib/coupons.js` — coupon normalization, lookup, validation, discount calculation, and active coupon listing.
- `lib/dates.js` — current date, date key normalization, and fiscal year helpers.
- `lib/inventory.js` — product lookup, sellable stock, stock checks, reservation, release, and summary.
- `lib/invoice.js` — invoice figures and printable HTML rendering.
- `lib/ledger.js` — customer lookup/listing, Khata order charges/reversals, and settlements.
- `lib/orders.js` — adding, finding, cancelling, and filtering orders.
- `lib/pricing.js` — subtotal, coupon discount delegation, and checkout total calculation.
- `lib/reports.js` — dashboard summary and GST reconciliation calculations.
- `lib/store.js` — JSON database read/write and audit log append.
- `lib/tax.js` — item GST rate resolution, slab percentage, and CGST/SGST split.

## Commands

- Start the app: `npm start` (runs `node server.js`).
- Run tests: `node --test`. No test files are currently present; `npm test` is a placeholder that exits with an error.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed.

Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
