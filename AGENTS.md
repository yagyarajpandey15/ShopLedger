# ShopLedger

## Stack

- Node.js with CommonJS, Express 4, and body-parser 1 for JSON requests.
- Static HTML, CSS, and browser JavaScript in `public/`.
- `server.js` mounts the API under `/api` and serves printable HTML invoices. `config.js` holds shop, GST, inventory, and coupon settings. `lib/store.js` persists state in `data/db.json`.

## Module map

- `routes/products.js` — Lists products and active coupons.
- `routes/orders.js` — Lists, retrieves, places, and cancels orders.
- `routes/customers.js` — Lists Khata customers and records settlements.
- `routes/reports.js` — Serves dashboard and GST reconciliation data, pricing previews, and a key-protected export.
- `lib/coupons.js` — Normalizes and validates coupon codes, calculates discounts, and lists active coupons.
- `lib/dates.js` — Provides today's date, normalized date keys, and fiscal-year labels.
- `lib/inventory.js` — Looks up products, checks sellable stock, deducts physical stock, releases held quantities, and summarizes inventory.
- `lib/invoice.js` — Recalculates invoice figures and renders printable HTML with a warning when the total differs from the stored order total.
- `lib/ledger.js` — Computes Khata balances, charges and reverses order debits, and records settlements.
- `lib/orders.js` — Adds, retrieves, lists, and cancels orders, including calls to release held stock and reverse Khata debits.
- `lib/pricing.js` — Calculates checkout subtotal, allocates coupon discounts across lines, and computes GST and totals.
- `lib/reports.js` — Aggregates dashboard figures and compares invoice figures with stored order figures.
- `lib/store.js` — Reads and overwrites the JSON database, fills missing top-level defaults, and keeps the latest 100 audit entries.
- `lib/tax.js` — Resolves GST rates from an explicit rate, an HSN match, or the fallback rate, and splits GST into CGST and SGST.

## Commands

- Start the app with `node server.js` (also the package's start script).
- Run tests with `node --test`. The current repository has no test files, and its package test script is a failing placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests must use in-memory data and must never read or write `data/db.json`.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed. Checkout saves totals from `lib/pricing.js`, while `lib/invoice.js` recomputes GST on gross line values and applies coupons using separate rules.

Allowed files: `lib/invoice.js`, and `lib/tax.js` only if truly needed.
