// Loads and checks everything the site is built from.
import { readFile, readdir } from "node:fs/promises";

const SUPPLY = { width: 3600, height: 4800 }; // 12 x 16 in at 300 dpi
export const FORMATS = {
  framed: SUPPLY,
  wood: SUPPLY,
  canvas: SUPPLY,
  metal: SUPPLY,
  unframed: SUPPLY,
  tote: { width: 3600, height: 4200 },
  flask: { width: 2700, height: 3000 },
  calendar: { width: 3600, height: 2700 },
};

// Only these catalogue columns may ever reach a visitor.
const PUBLIC_COLUMNS = ["sku", "variant", "format", "dimensions"];

export function parseCsv(text) {
  const rows = [[]];
  let cell = "", quoted = false;
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { rows.at(-1).push(cell); cell = ""; }
    else if (ch === "\n") { rows.at(-1).push(cell); cell = ""; rows.push([]); }
    else cell += ch;
  }
  if (cell || rows.at(-1).length) rows.at(-1).push(cell);
  const [head, ...body] = rows.filter((r) => r.length && r.some((c) => c.trim()));
  return body.map((r) => Object.fromEntries(head.map((key, i) => [key.trim(), (r[i] ?? "").trim()])));
}

export function cents(value, where) {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) throw Error(`${where}: "${value}" is not a price like 59.00`);
  return Math.round(Number(value) * 100);
}

const json = async (file) => JSON.parse(await readFile(file, "utf8"));

export async function load({ root, catalogue, live }) {
  const [business, content, journal, policies, csv] = await Promise.all([
    json(root + "/content/business.json"),
    json(root + "/content/designs.json"),
    json(root + "/content/journal.json"),
    json(root + "/content/policies.json"),
    readFile(catalogue, "utf8"),
  ]);
  const rows = parseCsv(csv);
  const problems = [];
  const seen = new Set();
  const categories = new Map(content.categories.map((c) => [c.slug, c]));
  const collections = new Map(content.collections.map((c) => [c.slug, c]));
  const known = new Set(content.designs.map((d) => d.id));

  for (const row of rows) {
    const at = `catalogue.csv ${row.sku || "(no SKU)"}`;
    if (!/^ASP-(WA|WP|FC|MP|TB|TF|CA)-[A-Z0-9-]+$/.test(row.sku)) problems.push(`${at}: SKU is missing or malformed`);
    if (seen.has(row.sku)) problems.push(`${at}: duplicate SKU`);
    seen.add(row.sku);
    if (!known.has(row.design_id)) problems.push(`${at}: no design ${row.design_id} in designs.json`);
    if (!categories.has(row.category)) problems.push(`${at}: unknown category "${row.category}"`);
    if (!collections.has(row.collection)) problems.push(`${at}: unknown collection "${row.collection}"`);
    if (!FORMATS[row.format]) problems.push(`${at}: unknown format "${row.format}"`);
    if (!["draft", "live", "archived"].includes(row.publication_status)) problems.push(`${at}: status must be draft, live or archived`);
    try { cents(row.price_usd, at); } catch (err) { problems.push(err.message); }
  }
  if (problems.length) throw Error("Fix the product data:\n- " + problems.join("\n- "));

  const visible = rows.filter((r) => (live ? r.publication_status === "live" : r.publication_status !== "archived"));
  const designs = content.designs
    .map((design) => {
      const mine = visible.filter((r) => r.design_id === design.id);
      if (!mine.length) return null;
      if (new Set(mine.map((r) => r.category + r.collection)).size > 1)
        throw Error(`${design.id}: all variants must share one category and collection`);
      const variants = mine.map((r) => ({
        ...Object.fromEntries(PUBLIC_COLUMNS.map((key) => [key, r[key]])),
        price: cents(r.price_usd, r.sku),
      }));
      return {
        ...design,
        category: categories.get(mine[0].category),
        collection: collections.get(mine[0].collection),
        variants,
        from: Math.min(...variants.map((v) => v.price)),
        url: `/shop/${design.slug}/`,
      };
    })
    .filter(Boolean);

  // Categories and collections appear only while something in them is on show.
  const used = (all, key) => [...all.values()].filter((entry) => designs.some((d) => d[key] === entry));
  if (live) assertReady({ business, policies, content, rows: visible });
  return { business, journal: journal.filter((p) => !live || p.status === "approved"), policies, designs, categories: used(categories, "category"), collections: used(collections, "collection") };
}

// A public build must not contain sample prices, gaps or unapproved products.
function assertReady({ business, policies, content, rows }) {
  const missing = [];
  if (!business.approved) missing.push("business.json: set approved to true once the details are checked");
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(business.origin)) missing.push("business.json: origin (the https:// domain)");
  for (const key of ["legalName", "email", "address", "replyTime"]) if (!business[key]) missing.push(`business.json: ${key}`);
  for (const [name, policy] of Object.entries(policies))
    if (policy.body.some((p) => p.includes("[["))) missing.push(`policies.json: gaps remain in ${name}`);
  for (const c of content.categories)
    if (/to be confirmed/i.test(c.materials + c.care)) missing.push(`designs.json: materials and care for ${c.name}`);
  if (!rows.length) missing.push("catalogue.csv: no product has publication_status live");
  for (const r of rows) {
    if (r.price_status !== "confirmed") missing.push(`${r.sku}: price is not confirmed`);
    if (r.quality_approval !== "approved") missing.push(`${r.sku}: quality is not approved`);
    if (!r.gelato_product_uid) missing.push(`${r.sku}: no Gelato product UID`);
    if (!r.dimensions) missing.push(`${r.sku}: no dimensions`);
  }
  if (missing.length) throw Error("Not ready for a production build:\n- " + missing.join("\n- "));
}

// artwork/ASP-ART-001.jpg is the artwork; ASP-ART-001-2.jpg onwards are photos of the product.
export const SITE_IMAGES = ["home-hero", "art-islands", "sakura-sprig", "season-spring", "season-summer", "season-autumn", "season-winter"];
const NAMES = new RegExp(`^(ASP-ART-\\d{3}|${SITE_IMAGES.join("|")})(?:-(\\d+))?\\.(jpe?g|png|webp|avif|tiff?)$`, "i");
export async function findArtwork(folder) {
  const found = new Map();
  for (const file of (await readdir(folder).catch(() => [])).sort()) {
    const match = file.match(NAMES);
    if (!match) continue;
    const key = SITE_IMAGES.includes(match[1].toLowerCase()) ? match[1].toLowerCase() : match[1].toUpperCase();
    const entry = found.get(key) ?? { main: null, extra: [] };
    if (match[2]) entry.extra.push({ file, order: Number(match[2]) });
    else if (entry.main) throw Error(`artwork/: both ${entry.main} and ${file} claim to be ${key}`);
    else entry.main = file;
    found.set(key, entry);
  }
  for (const entry of found.values()) entry.extra.sort((a, b) => a.order - b.order);
  return found;
}
