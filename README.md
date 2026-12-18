# ASPECT

**Elevate your space.** A storefront for Japanese-inspired wood prints, framed canvases, posters, calendars and tote bags, made for US customers and printed to order.

![The ASPECT homepage, with three framed prints in a sunlit room](10_Documentation/images/home.png)

> **Status: design preview.** Artwork, prices and product details are samples. Payments and fulfilment aren't connected, so nothing can be bought.

**[See the live preview](https://luishowin.github.io/aspect-print-studio/)**, updated on every push to `main`.

## Run it
You need [Node.js](https://nodejs.org) 22.13 or newer.

```sh
git clone https://github.com/luishowin/aspect-print-studio.git
cd aspect-print-studio/06_Website
npm install
npm run dev
```

Open http://localhost:5500. The page refreshes whenever you save a change.

| Command, in `06_Website` | Does |
| --- | --- |
| `npm run dev` | Live server with automatic refresh |
| `npm test` | Checks the build, links, product data, privacy rules and cart |
| `npm run build` | Writes the preview site to `dist/` |
| `npm run preview` | Serves the site through Cloudflare's local runtime, with its security headers |
| `npm run build:production` | Public build. Refuses to run until samples and gaps are resolved |

## What's inside
- 10 sample designs with 18 variants, in five categories and four seasonal collections
- Product pages with a variant picker, and a cart saved in the browser
- Search, an About page, Inspirations articles, and draft policies with their open questions highlighted
- Plain HTML, CSS and JavaScript in the browser, with no framework
- Keyboard access, reduced-motion support, and pages readable without JavaScript

| Product page | Phone |
| --- | --- |
| ![A product page with a framed print and size options](10_Documentation/images/product.png) | ![The homepage on a phone](10_Documentation/images/phone.png) |

## Find your way around
| Path | Holds |
| --- | --- |
| [`01_Brand`](01_Brand/README.md) | Logo files and brand guide |
| [`04_Products`](04_Products/README.md) | Product catalogue and what each column means |
| [`06_Website`](06_Website/README.md) | Storefront source, plus how to add artwork and edit content |
| [`10_Documentation`](10_Documentation/README.md) | [Architecture](10_Documentation/ARCHITECTURE.md), [decisions](10_Documentation/DECISIONS.md), [launch checklist](10_Documentation/LAUNCH_CHECKLIST.md) |

The other numbered folders organise research, artwork masters, marketing, operations, finance and support. Private files in them are excluded from git.

## Next
Hosted checkout, an order record, and Gelato draft orders approved by hand. See the [architecture notes](10_Documentation/ARCHITECTURE.md#planned-milestone-2).

## Rights
Copyright © 2026 ASPECT. All rights reserved. The code is public to read, but no license is granted to reuse the code, brand, logo or artwork. Cormorant Garamond and Instrument Sans are included under the SIL Open Font License; see [`06_Website/public/fonts`](06_Website/public/fonts).
