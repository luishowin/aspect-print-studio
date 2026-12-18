import { test } from "node:test";
import assert from "node:assert/strict";
import { access, copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";
import { findArtwork, parseCsv } from "../scripts/data.mjs";
import * as cart from "../public/cart.js";

const run = promisify(execFile);
const root = fileURLToPath(new URL("..", import.meta.url));
const CSV = join(root, "../04_Products/catalogue.csv");
const build = (...args) => run(process.execPath, [join(root, "scripts/build.mjs"), ...args]);

async function scratch(t) {
  const dir = await mkdtemp(join(tmpdir(), "aspect-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, "art"));
  return dir;
}
const files = async (dir, ext) => (await readdir(dir, { recursive: true })).filter((f) => f.endsWith(ext));

test("the preview build is complete, private and free of broken links", async (t) => {
  const dir = await scratch(t), out = join(dir, "out");
  await build(`--out=${out}`, `--artwork=${join(dir, "art")}`);
  const pages = await files(out, ".html");
  assert.ok(pages.length >= 33, `${pages.length} pages`);
  const titles = new Set();
  for (const page of pages) {
    const html = await readFile(join(out, page), "utf8");
    assert.match(html, /noindex,nofollow/, page);
    assert.match(html, /Design preview\./, page);
    assert.equal((html.match(/<h1/g) ?? []).length, 1, `${page} has one h1`);
    assert.doesNotMatch(html, /undefined|NaN|\[object|\[\[/, page);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(!titles.has(title), `repeated title: ${title}`);
    titles.add(title);
    const urls = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    const sets = [...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(" ")[0]));
    for (const url of [...urls, ...sets]) {
      const path = url.split(/[?#]/)[0];
      await access(join(out, path, path.endsWith("/") ? "index.html" : ""));
    }
  }
});

test("a subfolder build keeps every address inside the subfolder", async (t) => {
  const dir = await scratch(t), out = join(dir, "out"), art = join(dir, "art"), base = "/studio";
  await sharp({ create: { width: 1200, height: 1600, channels: 3, background: "#5B7165" } }).jpeg().toFile(join(art, "ASP-ART-014.jpg"));
  await build(`--out=${out}`, `--artwork=${art}`, `--base=${base}/`);
  const exists = (url) => {
    assert.ok(url.startsWith(`${base}/`), url);
    const path = url.slice(base.length).split(/[?#]/)[0];
    return access(join(out, path, path.endsWith("/") ? "index.html" : ""));
  };
  for (const page of await files(out, ".html")) {
    const html = await readFile(join(out, page), "utf8");
    const sets = [...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(", ").map((s) => s.split(" ")[0]));
    for (const url of [...[...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]), ...sets]) await exists(url);
  }
  for (const item of Object.values(JSON.parse(await readFile(join(out, "catalogue.json"), "utf8")))) { await exists(item.url); await exists(item.image); }
  assert.doesNotMatch(await readFile(join(out, "site.css"), "utf8"), /url\(\//);
  for (const f of await files(out, ".js")) assert.doesNotMatch(await readFile(join(out, f), "utf8"), /["'`]\/[a-z]/, f);
  await assert.rejects(build(`--out=${out}`, "--base=studio"), /must look like/);
});

test("supplier and cost data never reach the site", async (t) => {
  const dir = await scratch(t), out = join(dir, "out"), csv = join(dir, "catalogue.csv");
  const lines = (await readFile(CSV, "utf8")).trim().split("\n");
  const head = lines[0].split(",");
  const rows = parseCsv(lines.join("\n")).map((r) => ({ ...r, gelato_product_uid: "SECRETUID", artwork_source: "SECRETSOURCE", production_cost_usd: "98765.43" }));
  head.push("production_cost_usd"); // even if someone adds a cost column back
  await writeFile(csv, [head.join(","), ...rows.map((r) => head.map((h) => `"${r[h]}"`).join(","))].join("\n"));
  await build(`--out=${out}`, `--catalogue=${csv}`, `--artwork=${join(dir, "art")}`);
  for (const ext of [".html", ".json", ".js"])
    for (const f of await files(out, ext)) assert.doesNotMatch(await readFile(join(out, f), "utf8"), /SECRET|98765|gelato_product_uid|_cost_usd/, f);
});

test("the catalogue matches the launch plan", async () => {
  const rows = parseCsv(await readFile(CSV, "utf8"));
  assert.ok(!Object.keys(rows[0]).some((key) => /cost|margin/.test(key)), "costs belong in 08_Finance, not a public file");
  assert.equal(new Set(rows.map((r) => r.sku)).size, rows.length);
  const shown = rows.filter((r) => r.publication_status !== "archived");
  assert.equal(shown.length, 18);
  const designs = (category) => new Set(shown.filter((r) => r.category === category).map((r) => r.design_id)).size;
  assert.deepEqual(["wood-prints", "framed-canvases", "metal-framed-posters", "calendars", "tote-bags"].map(designs), [3, 3, 2, 1, 1]);
});

test("bad product data stops the build and keeps the last good site", async (t) => {
  const dir = await scratch(t), out = join(dir, "out"), csv = join(dir, "catalogue.csv");
  await build(`--out=${out}`, `--artwork=${join(dir, "art")}`);
  const good = await readFile(CSV, "utf8");
  await writeFile(csv, good.replace("59.00", "free") + good.trim().split("\n").at(-1) + "\n");
  await assert.rejects(build(`--out=${out}`, `--catalogue=${csv}`), (err) => /not a price/.test(err.stderr) && /duplicate SKU/.test(err.stderr));
  await access(join(out, "index.html"));
});

test("a production build refuses samples and gaps", async (t) => {
  const dir = await scratch(t);
  await assert.rejects(build("--production", `--out=${join(dir, "out")}`), (err) => {
    for (const text of ["approved", "origin", "gaps remain in shipping", "no product has publication_status live"]) assert.match(err.stderr, new RegExp(text));
    return true;
  });
});

test("supplied artwork and photos replace placeholders", async (t) => {
  const dir = await scratch(t), out = join(dir, "out"), art = join(dir, "art");
  const picture = (file, width, height) => sharp({ create: { width, height, channels: 3, background: "#5B7165" } }).jpeg().toFile(join(art, file));
  await picture("ASP-ART-014.jpg", 1200, 1600);
  await picture("ASP-ART-014-10.jpg", 900, 600);
  await picture("ASP-ART-014-2.jpg", 700, 900);
  await picture("home-hero.jpg", 2000, 1100);
  const { stdout, stderr } = await build(`--out=${out}`, `--artwork=${art}`);
  assert.match(stdout, /9 waiting for artwork/);
  assert.match(stderr, /1200 x 1600.*needed for print/);
  const html = await readFile(join(out, "shop/sakura-branch/index.html"), "utf8");
  assert.doesNotMatch(html, /Artwork to come/);
  assert.ok(html.indexOf("asp-art-014-2-") < html.indexOf("asp-art-014-10-"), "photos stay in number order");
  assert.match(await readFile(join(out, "index.html"), "utf8"), /home-hero-2000\.webp/);
  assert.equal((await sharp(join(out, "assets/art/asp-art-014-480.webp")).metadata()).width, 480);
  await copyFile(join(art, "ASP-ART-014.jpg"), join(art, "ASP-ART-014.png"));
  await assert.rejects(findArtwork(art), /both/);
});

test("CSV handles quotes, commas, line endings and a byte order mark", () => {
  assert.deepEqual(parseCsv('﻿a,b\r\n"x, ""y""",2\r\n\r\n'), [{ a: 'x, "y"', b: "2" }]);
});

test("the cart merges, limits and ignores bad entries", () => {
  const catalogue = { A: { price: 3400 }, B: { price: 1050 } };
  assert.deepEqual(cart.add([{ sku: "A", qty: 1 }], "A"), [{ sku: "A", qty: 2 }]);
  assert.equal(cart.add([{ sku: "A", qty: cart.MAX }], "A")[0].qty, cart.MAX);
  assert.deepEqual(cart.setQty([{ sku: "A", qty: 2 }], "A", 0), []);
  assert.deepEqual(cart.clean([{ sku: "A", qty: -1 }, { sku: "B", qty: "2" }, { sku: "gone", qty: 1 }, { sku: "toString", qty: 1 }, null], catalogue), [{ sku: "B", qty: 2 }]);
  assert.deepEqual(cart.clean("nonsense"), []);
  assert.equal(cart.subtotal([{ sku: "A", qty: 2 }, { sku: "B", qty: 1 }], catalogue), 7850);
  assert.equal(cart.money(7850), "$78.50");
  assert.deepEqual(cart.read({ getItem: () => "{broken" }), []);
  assert.equal(cart.write(null, []), false);
});
