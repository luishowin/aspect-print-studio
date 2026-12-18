import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { FORMATS, SITE_IMAGES, findArtwork, load } from "./data.mjs";
import { placeholder } from "./placeholder.mjs";
import { layout } from "../templates/layout.mjs";
import { home } from "../templates/home.mjs";
import * as shop from "../templates/shop.mjs";
import { product, productSchema } from "../templates/product.mjs";
import * as editorial from "../templates/editorial.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const live = process.argv.includes("--production");
const option = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const out = resolve(option("out", join(root, "dist")));
const artwork = resolve(option("artwork", join(root, "artwork")));
const catalogue = resolve(option("catalogue", join(root, "../04_Products/catalogue.csv")));

// For hosting in a subfolder, such as GitHub Pages: --base=/aspect-print-studio
const base = option("base", "").replace(/\/+$/, "");
if (base && !/^(\/[\w.-]+)+$/.test(base)) throw Error("--base must look like /folder");
const rebase = (html) =>
  base
    ? html
        .replace(/(\s(?:href|src)=")\/(?!\/)/g, `$1${base}/`)
        .replace(/\ssrcset="([^"]+)"/g, (_, set) => ` srcset="${set.replace(/(^|, )\//g, `$1${base}/`)}"`)
    : html;

// Check everything first, so a failed build leaves the last good one in place.
const site = { live, year: new Date().getFullYear(), ...(await load({ root, catalogue, live })) };
const supplied = await findArtwork(artwork);

await rm(out, { recursive: true, force: true });
await mkdir(join(out, "assets/art"), { recursive: true });
await cp(join(root, "public"), out, { recursive: true });

async function resize(file, name, { large = false } = {}) {
  const source = sharp(join(artwork, file)).rotate();
  const { width, height } = (await source.metadata()).autoOrient;
  const widths = [480, 960, 1600].filter((w) => w < width);
  if (widths.length < 3 || large) widths.push(Math.min(width, 2400));
  const set = [];
  for (const w of widths) {
    const path = `/assets/art/${name}-${w}.webp`;
    await source.clone().resize({ width: w }).toColourspace("srgb").webp({ quality: 82 }).toFile(join(out, path));
    set.push([path, w]);
  }
  const [src, w] = set.at(-1);
  return { src, srcset: set.map(([p, n]) => `${p} ${n}w`).join(", "), width: w, height: Math.round((w * height) / width), original: { width, height } };
}

for (const design of site.designs) {
  const files = supplied.get(design.id);
  const need = FORMATS[design.variants[0].format];
  if (files?.main) {
    design.image = await resize(files.main, design.id.toLowerCase());
    const { width, height } = design.image.original;
    if (Math.min(width, height) < Math.min(need.width, need.height) || Math.max(width, height) < Math.max(need.width, need.height))
      console.warn(`${files.main} is ${width} x ${height}. Fine for the website, below the ${need.width} x ${need.height} needed for print.`);
  } else {
    if (live) throw Error(`${design.id}: a live product needs its artwork in artwork/`);
    const src = `/assets/art/${design.id.toLowerCase()}.svg`;
    await writeFile(join(out, src), placeholder(design, need));
    design.image = { src, width: 600, height: Math.round((600 * need.height) / need.width), placeholder: true };
  }
  design.photos = [];
  for (const { file, order } of files?.extra ?? []) design.photos.push(await resize(file, `${design.id.toLowerCase()}-${order}`));
}
site.images = {};
for (const name of SITE_IMAGES) {
  const file = supplied.get(name)?.main;
  if (file) site.images[name] = await resize(file, name, { large: name === "home-hero" || name === "art-islands" });
  else if (live) throw Error(`A production build needs ${name} in artwork/`);
}

const sitemap = [];
async function page(route, title, description, body, { noindex = false, head = "" } = {}) {
  const file = join(out, route.endsWith("/") ? route + "index.html" : route);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, rebase(layout({ site, route, title, description, body, noindex, head })));
  if (!noindex) sitemap.push(route);
}

await page("/", "Home", "Art and everyday objects inspired by the places, seasons and crafts of Japan. Printed to order.", home(site));
await page("/shop/", "Shop", "Wood prints, framed canvases, posters, calendars and tote bags inspired by Japan.", shop.shop(site));
for (const c of site.categories) await page(`/shop/${c.slug}/`, c.name, c.line, shop.category(site, c));
for (const d of site.designs)
  await page(d.url, `${d.title}, ${d.category.singular.toLowerCase()}`, `${d.brief} ${d.category.singular} from ASPECT, printed to order.`, product(site, d), { head: live ? productSchema(site, d) : "" });
await page("/collections/", "Collections", "Four seasonal collections: spring, summer, autumn and winter.", shop.collections(site));
for (const c of site.collections) await page(`/collections/${c.slug}/`, c.name, c.line, shop.collection(site, c));
await page("/our-story/", "Our Story", "Why ASPECT exists and how each design is made.", editorial.story(site));
await page("/inspirations/", "Inspirations", "Places, seasons, crafts and practical notes on living with art.", editorial.inspirations(site));
for (const p of site.journal) await page(`/inspirations/${p.slug}/`, p.title, p.summary, editorial.post(site, p));
for (const [slug, p] of Object.entries(site.policies)) await page(`/${slug}/`, p.title, p.summary, editorial.policy(site, p));
await page("/contact/", "Contact", "How to reach ASPECT.", editorial.contact(site));
await page("/search/", "Search", "Search ASPECT designs.", shop.search(site), { noindex: true });
await page("/account/", "Accounts", "Accounts are not open yet.", shop.account(), { noindex: true });
await page("/cart/", "Your cart", "Items in your cart.", shop.cart(), { noindex: true });
await page("/checkout/", "Checkout preview", "Ordering is not open yet.", shop.checkout(), { noindex: true });
await page("/404.html", "Page not found", "This page does not exist.", editorial.notFound(), { noindex: true });

// What the cart needs to show an item. The browser never decides a price that is charged.
await writeFile(
  join(out, "catalogue.json"),
  JSON.stringify(
    Object.fromEntries(
      site.designs.flatMap((d) =>
        d.variants.map((v) => [v.sku, { title: d.title, variant: v.variant, kind: d.category.singular, price: v.price, url: base + d.url, image: base + (d.image.srcset?.split(" ")[0] ?? d.image.src) }]),
      ),
    ),
  ),
);
await writeFile(join(out, "robots.txt"), live ? `User-agent: *\nAllow: /\nSitemap: ${site.business.origin}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n");
if (live)
  await writeFile(
    join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemap.map((r) => `<url><loc>${site.business.origin}${r}</loc></url>`).join("")}</urlset>`,
  );

const waiting = site.designs.filter((d) => d.image.placeholder).length;
console.log(`Built the ${live ? "production" : "preview"} site: ${site.designs.length} designs, ${site.designs.flatMap((d) => d.variants).length} variants${waiting ? `, ${waiting} waiting for artwork` : ""}.`);
