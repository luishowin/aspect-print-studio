import { card, e, group, icon, img } from "./lib.mjs";
import { pageHead } from "./layout.mjs";

const tabs = (site, current) =>
  `<nav class="tabs wrap" aria-label="Product categories"><a href="/shop/"${current ? "" : ' aria-current="page"'}>All</a>${site.categories
    .map((c) => `<a href="/shop/${c.slug}/"${c.slug === current ? ' aria-current="page"' : ""}>${e(c.name)}</a>`)
    .join("")}</nav>`;

export const shop = (site) =>
  pageHead("Shop", `Wood prints, canvases, posters, calendars and tote bags inspired by Japan.`) +
  tabs(site, "") +
  site.categories
    .map((c) => [c, site.designs.filter((d) => d.category.slug === c.slug)])
    .filter(([, list]) => list.length)
    .map(([c, list]) => `<section class="wrap shelf"><h2>${e(c.name)}</h2>${group(list)}</section>`)
    .join("");

export const category = (site, c) =>
  pageHead(c.name, c.line) + tabs(site, c.slug) + `<section class="wrap shelf">${group(site.designs.filter((d) => d.category.slug === c.slug), 2)}</section>`;

export const collections = (site) =>
  pageHead("Collections", "Four seasons, each with its own colors and its own pace.") +
  `<div class="wrap collection-list">${site.collections
    .map((c) => {
      const list = site.designs.filter((d) => d.collection.slug === c.slug);
      return `<a class="collection" href="/collections/${c.slug}/"><div class="swatches">${list.slice(0, 3).map((d) => img(/^(tote|calendar)$/.test(d.variants[0].format) && d.photos.length ? d.photos[0] : d.image, { sizes: "20vw" })).join("")}</div><div><h2>${e(c.name)}${c.native ? ` <i lang="ja-Latn">${e(c.native)}</i>` : ""}</h2><p>${e(c.line)}</p><p class="count">${list.length} ${list.length === 1 ? "design" : "designs"}</p></div></a>`;
    })
    .join("")}</div>`;

export const collection = (site, c) =>
  pageHead(c.name, c.intro) + `<section class="wrap shelf">${group(site.designs.filter((d) => d.collection.slug === c.slug), 2)}</section>`;

export const cart = () =>
  pageHead("Your cart") +
  `<div class="wrap" data-cart-page><noscript><p>The cart needs JavaScript. You can still browse every product without it.</p></noscript><p data-cart-loading hidden>Loading your cart…</p></div>`;

export const checkout = () =>
  pageHead("Ordering isn’t open yet", "This is a preview of the store, so nothing can be bought and no details are collected.") +
  `<div class="wrap checkout"><section><h2>How checkout will work</h2><p>You’ll review your order here, then pay on our payment provider’s secure page. ASPECT will never see your card number.</p><p>After payment, we’ll check the order and send it to print. You’ll get an email when it ships.</p><p><a class="button quiet" href="/cart/">Back to cart</a></p></section><section data-checkout-summary></section></div>`;

export const search = (site) =>
  pageHead("Search") +
  `<div class="wrap search" data-search><form role="search" hidden><label class="sr" for="q">Search designs</label>${icon("search")}<input id="q" type="search" name="q" placeholder="Try Fuji, tote or autumn" autocomplete="off"></form><p class="count" role="status" data-search-status></p><div class="grid three">${site.designs
    .map((d) => card(d, { level: 2 }).replace("<article", `<article data-words="${e([d.title, d.brief, d.category.name, d.category.singular, d.collection.name, d.collection.native ?? ""].join(" ").toLowerCase())}"`))
    .join("")}</div></div>`;

export const account = () =>
  pageHead("Accounts aren’t open yet", "They’ll arrive with ordering. Until then your cart is saved in this browser, with no sign-in needed.", '<p><a class="button" href="/shop/">Go to the shop</a></p>');
