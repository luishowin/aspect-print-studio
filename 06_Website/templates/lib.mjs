export const e = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

export const money = (cents) => (cents % 100 ? `$${(cents / 100).toFixed(2)}` : `$${cents / 100}`);

export const priceLabel = (design) => (design.variants.length > 1 ? "From " : "") + money(design.from);

const paths = {
  bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
};
export const icon = (name) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

export const img = (image, { alt = "", sizes = "100vw", eager = false } = {}) =>
  `<img src="${e(image.src)}"${image.srcset ? ` srcset="${e(image.srcset)}" sizes="${e(sizes)}"` : ""} width="${image.width}" height="${image.height}" alt="${e(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

// Shows a design on its product: a frame, a bag, a flask or a calendar.
export function visual(design, { format = design.variants[0].format, ...options } = {}) {
  const art = `<div class="art">${img(design.image, { ...options, alt: options.decorative ? "" : altText(design) })}</div>`;
  const shape = {
    framed: art,
    unframed: art,
    tote: `<svg class="handle" viewBox="0 0 100 46" fill="none" aria-hidden="true"><path d="M27 46C27 14 35 3 50 3s23 11 23 43"/></svg><div class="bag">${art}</div>`,
    flask: `<div class="cap"></div><div class="neck"></div><div class="body">${art}</div>`,
    calendar: `${art}<div class="wire"></div><div class="month">${"<i></i>".repeat(35)}</div>`,
  }[format];
  return `<div class="visual" data-format="${e(format)}"><div class="shape">${shape}</div></div>`;
}

const altText = (design) =>
  design.image.placeholder ? `Placeholder for ${design.title}. Artwork to come.` : `${design.title}. ${design.brief}`;

export const card = (design, { sizes = "(min-width: 900px) 24vw, 45vw", level = 3 } = {}) => `
<article class="card">
  <a href="${design.url}">
    ${visual(design, { sizes, decorative: true })}
    <div class="card-text"><h${level}>${e(design.title)}</h${level}><p>${e(design.category.singular)}</p><p class="price">${priceLabel(design)}</p></div>
  </a>
</article>`;

// Small text format for journal and policy copy: ## heading, **bold**, [[gap]].
export const prose = (blocks) =>
  blocks
    .map((block) => {
      const text = e(block.replace(/^## /, ""))
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\[\[(.+?)\]\]/g, '<mark class="gap">To do: $1</mark>');
      return block.startsWith("## ") ? `<h2>${text}</h2>` : `<p>${text}</p>`;
    })
    .join("\n");

// Several designs make a grid; a single one gets a wide feature panel.
export const group = (designs, level = 3) =>
  designs.length === 1
    ? `<article class="feature"><a href="${designs[0].url}">${visual(designs[0], { decorative: true, sizes: "45vw" })}<div><h${level}>${e(designs[0].title)}</h${level}><p>${e(designs[0].brief)}</p><p>${e(designs[0].story)}</p><p class="price">${priceLabel(designs[0])}</p></div></a></article>`
    : `<div class="grid three">${designs.map((d) => card(d, { level })).join("")}</div>`;
