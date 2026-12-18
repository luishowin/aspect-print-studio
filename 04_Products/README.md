# Products

`catalogue.csv` is the master record, with one row per sellable variant. Open it in LibreOffice and save it as CSV (UTF-8, comma separated).

| Column | Notes |
| --- | --- |
| `sku` | Never reuse or change one after a sale |
| `design_id` | Matches `06_Website/content/designs.json` and artwork file names |
| `product_name` | For your reference. The site title comes from `designs.json` |
| `category`, `collection` | Must match the names in `designs.json` |
| `artwork_version`, `artwork_source` | For example `v1.2`, and original, licensed or AI-assisted |
| `format` | wood, canvas, metal, tote or calendar. The archived range also uses framed, unframed and flask |
| `gelato_product_uid` | From the Gelato catalogue |
| `price_usd`, `price_status` | Status is sample or confirmed |
| `quality_approval` | pending or approved, after seeing a physical sample |
| `publication_status` | draft, live or archived. Archived designs, and any category or collection left empty, are hidden from the site |

A public build accepts only variants marked **live**. Each needs a confirmed price, quality approval, dimensions and a Gelato UID. All current prices are samples.

This file is in a public repository. Supplier costs and margins belong in `08_Finance/costs.csv`, which stays on your computer.
