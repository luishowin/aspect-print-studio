import { e, icon } from "./lib.mjs";

const nav = [["/shop/", "Shop"], ["/collections/", "Collections"], ["/our-story/", "Our Story"], ["/journal/", "Journal"]];
const logo = (tone) => `<img src="/assets/aspect-horizontal-${tone}.svg" alt="ASPECT" width="159" height="32">`;

export function layout({ site, route, title, description, body, noindex, head = "" }) {
  const { business, live, categories } = site;
  const current = (href) => (route.startsWith(href) ? ` aria-current="${route === href ? "page" : "true"}"` : "");
  const links = nav.map(([href, label]) => `<a href="${href}"${current(href)}>${label}</a>`).join("");
  const full = route === "/" ? `${business.name}. ${business.tagline}` : `${title} | ${business.name}`;
  const canonical = live ? `<link rel="canonical" href="${e(business.origin + route)}"><meta property="og:url" content="${e(business.origin + route)}">` : "";
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(full)}</title>
<meta name="description" content="${e(description)}">
<meta name="theme-color" content="#F7F4ED">
${!live || noindex ? '<meta name="robots" content="noindex,nofollow">' : ""}${canonical}
<meta property="og:title" content="${e(full)}"><meta property="og:description" content="${e(description)}"><meta property="og:type" content="website">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/cormorant-garamond.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script type="module" src="/site.js"></script>${head}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${live ? "" : '<p class="notice">Design preview. Artwork, prices and product details are samples.</p>'}
<header class="site-header"><div class="wrap">
  <a class="brand" href="/">${logo("ink")}</a>
  <nav class="main-nav" aria-label="Main">${links}</nav>
  <a class="cart-link" href="/cart/">${icon("bag")}<span>Cart</span><span class="cart-count" data-cart-count hidden></span></a>
  <details class="menu"><summary aria-label="Menu"><span></span><span></span><span></span></summary><nav aria-label="Menu">
    <a class="menu-logo" href="/">${logo("ivory")}</a>
    <ul class="menu-main">${nav.map(([href, label]) => `<li><a href="${href}"${current(href)}><span>${label}</span></a></li>`).join("")}</ul>
    <ul class="menu-more"><li><a href="/cart/">Cart</a></li><li><a href="/contact/">Contact</a></li><li><a href="/shipping/">Shipping</a></li><li><a href="/returns/">Returns</a></li></ul>
  </nav></details>
</div></header>
<main id="main" tabindex="-1">${body}</main>
<footer class="site-footer"><div class="wrap">
  <div class="foot-brand"><a href="/">${logo("ivory")}</a><p>Japanese-inspired art and everyday objects, printed to order.</p></div>
  <nav aria-label="Shop"><h2>Shop</h2>${categories.map((c) => `<a href="/shop/${c.slug}/">${e(c.name)}</a>`).join("")}</nav>
  <nav aria-label="Explore"><h2>Explore</h2><a href="/collections/">Collections</a><a href="/our-story/">Our Story</a><a href="/journal/">Journal</a></nav>
  <nav aria-label="Help"><h2>Help</h2><a href="/contact/">Contact</a><a href="/shipping/">Shipping</a><a href="/returns/">Returns</a><a href="/privacy/">Privacy</a></nav>
  <p class="legal">© ${site.year} ${e(business.legalName || business.name)}</p>
</div></footer>
</body>
</html>
`;
}

export const pageHead = (title, line, extra = "") =>
  `<header class="page-head wrap"><h1>${e(title)}</h1>${line ? `<p>${e(line)}</p>` : ""}${extra}</header>`;
