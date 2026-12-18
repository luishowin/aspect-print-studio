import { card, e, img, money, visual } from "./lib.mjs";
import { FORMATS } from "../scripts/data.mjs";

export function product(site, design) {
  const { category: c, collection, variants } = design;
  const first = variants[0];
  const [photo, ...photos] = design.photos;
  const size = FORMATS[first.format];
  const related = [
    ...site.designs.filter((d) => d !== design && d.collection === collection),
    ...site.designs.filter((d) => d !== design && d.collection !== collection && d.category === c),
    ...site.designs.filter((d) => d !== design && d.collection !== collection && d.category !== c),
  ].slice(0, 3);
  const dims = [...new Set(variants.map((v) => v.dimensions).filter(Boolean))];
  return `
<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="/shop/">Shop</a><span aria-hidden="true">/</span><a href="/shop/${c.slug}/">${e(c.name)}</a></nav>
<div class="wrap product" data-product>
  <div class="gallery">
    ${photo ? img(photo, { alt: `${design.title}, ${c.singular.toLowerCase()}`, sizes: "(min-width: 900px) 55vw, 92vw", eager: true }) : ""}
    ${visual(design, { eager: !photo, sizes: "(min-width: 900px) 36vw, 70vw" })}
    ${design.image.placeholder ? `<p class="artnote">Artwork to come. ${design.id}, at least ${size.width.toLocaleString("en-US")} × ${size.height.toLocaleString("en-US")} px.</p>` : ""}
    ${photos.map((p, i) => img(p, { alt: `${design.title}, photo ${i + 2}`, sizes: "(min-width: 900px) 55vw, 92vw" })).join("")}
  </div>
  <div class="buy">
    <h1>${e(design.title)}</h1>
    <p class="lead">${e(design.brief)}</p>
    <p class="price" data-price aria-live="polite">${money(first.price)}</p>
    <form data-add>
      ${
        variants.length > 1
          ? `<fieldset><legend>Choose a size</legend>${variants
              .map((v, i) => `<label class="option"><input type="radio" name="sku" value="${e(v.sku)}" data-price="${money(v.price)}" data-format="${e(v.format)}"${i ? "" : " checked"}><span>${e(v.variant)}</span><span>${money(v.price)}</span></label>`)
              .join("")}</fieldset>`
          : `<input type="hidden" name="sku" value="${e(first.sku)}">`
      }
      <button class="button" type="submit">Add to cart</button>
      <noscript><p>Adding to the cart needs JavaScript.</p></noscript>
      <p class="added" role="status" data-added></p>
    </form>
    <dl class="facts">
      <div><dt>Dimensions</dt><dd>${dims.length ? dims.map(e).join(", ") : "To be confirmed."}</dd></div>
      <div><dt>Materials</dt><dd>${e(c.materials)}</dd></div>
      <div><dt>Care</dt><dd>${e(c.care)}</dd></div>
      <div><dt>Delivery</dt><dd>Printed to order for US addresses. ${site.live ? "" : "Timing and cost to be confirmed. "}<a href="/shipping/">Shipping</a> and <a href="/returns/">returns</a></dd></div>
    </dl>
  </div>
</div>
<section class="subject"><div class="wrap"><h2>About the subject</h2><div><p>${e(design.story)}</p><p><a href="/collections/${collection.slug}/">More from ${e(collection.name)}</a></p></div></div></section>
<section class="band wrap"><div class="section-head"><h2>You might also like</h2></div><div class="grid three">${related.map((d) => card(d)).join("")}</div></section>`;
}

export function productSchema(site, design) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: design.title,
    description: design.brief,
    image: site.business.origin + design.image.src,
    brand: { "@type": "Brand", name: site.business.name },
    offers: design.variants.map((v) => ({ "@type": "Offer", sku: v.sku, price: (v.price / 100).toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock", url: site.business.origin + design.url })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}
