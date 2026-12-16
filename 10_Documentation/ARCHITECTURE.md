# Architecture

## Today
```mermaid
flowchart LR
  CSV[04_Products/catalogue.csv] --> B[scripts/build.mjs]
  C[content/*.json] --> B
  A[artwork/] --> B
  B --> D[dist: static pages, images, catalogue.json]
  D --> S[Shopper's browser]
  S <--> L[(Browser storage: SKU and quantity)]
```

1. `scripts/data.mjs` reads and validates all content. Any problem stops the build before the last good site is replaced.
2. Only the SKU, variant, format, dimensions and price leave the product file. Supplier identifiers are never copied to the site.
3. `scripts/build.mjs` resizes artwork, or draws a placeholder, and writes one HTML file per page.
4. Pages can be read without JavaScript. `public/site.js` adds the variant picker, cart and menu. `public/cart.js` holds the cart rules.

Preview builds carry a notice and tell search engines not to index them. Production builds fail until every sample and gap is resolved.

GitHub Pages hosts the preview build. `.github/workflows/pages.yml` tests and publishes it on every push to `main`. The real shop is still planned for Cloudflare, which checkout needs.

## Planned: milestone 2
```mermaid
sequenceDiagram
  participant S as Shopper
  participant W as Cloudflare Worker
  participant P as PayPal
  participant D as Order record (D1)
  participant G as Gelato
  S->>W: SKUs and quantities
  W->>W: Look up prices
  W->>P: Create hosted payment
  S->>P: Pays on PayPal's page
  W->>P: Verify payment
  W->>D: Save order once
  W->>G: Create draft order
  Note over G: Owner approves by hand
  G->>W: Status and tracking
  W->>S: Email updates
```

Rules for that work:
- The browser never sets a price, and card details never touch ASPECT.
- A repeated request or webhook must not create a second order.
- Credentials live in Worker secrets, never in this repository.
- A failed Gelato request is saved and can be retried.
- Gelato sits behind one module, so it can be replaced.

None of this is built or verified against live accounts yet.
