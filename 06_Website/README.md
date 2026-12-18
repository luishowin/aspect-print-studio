# Storefront

A static site built by Node, with a small amount of browser JavaScript for the cart.

```
npm install
npm run dev       # live server at http://localhost:5500, refreshes on save
npm run build     # write the site to dist/
npm run preview   # serve it through Cloudflare's local runtime, port 8788
npm test
```

## Where things are
| Path | Holds |
| --- | --- |
| `../04_Products/catalogue.csv` | Products, variants, prices |
| `content/designs.json` | Titles, stories, categories, collections |
| `content/journal.json` | Articles on the Inspirations page. `image` names a site image to show instead of the design. Set `status` to `approved` to allow publishing |
| `content/policies.json` | Policies. Text in `[[double brackets]]` is an open question |
| `content/business.json` | Business name, email, address, domain, and `newsletter`, the sign-up form address |
| `templates/`, `public/` | Page templates, styles, browser scripts |

## Adding artwork
Put files in `artwork/`. The live server picks them up.

- `ASP-ART-001.jpg` is the artwork itself. The site places it in a frame, bag, flask or calendar.
- `ASP-ART-001-2.jpg`, `-3` and so on are photos of the product. The first one is also used on cards and category tiles.
- `home-hero`, `art-islands`, `sakura-sprig` and `season-spring`, `-summer`, `-autumn`, `-winter` are the homepage images. Keep the left of the hero and the right of `art-islands` calm, because text sits on them.

JPEG, PNG, WebP, AVIF and TIFF all work. The build makes smaller copies and warns when a file is too small to print.

## Going public
`npm run build:production` refuses to run until business details, policies, artwork, prices, approvals and Gelato UIDs are in place, and lists what is missing. Checkout still has to be built first (milestone 2).

## GitHub Pages preview
Every push to `main` runs the tests, builds the preview and publishes it at https://luishowin.github.io/aspect-print-studio/. The workflow is `.github/workflows/pages.yml`. If a test fails, the published site stays as it was.

The site sits in a subfolder there, so the workflow builds with `--base=/aspect-print-studio`. Leave that option out for a site at the root of its own domain.

GitHub Pages ignores `public/_headers`, so the security headers apply only on Cloudflare. Only committed artwork appears on the published site.

## Newsletter
Until `newsletter` is set, the preview form sends nothing and says so, and a public build leaves it out. When you set it, also add that address to `form-action` in `public/_headers`.

## Cart
The browser stores SKUs and quantities only. The checkout server must look up prices itself and never accept a total from the browser.
