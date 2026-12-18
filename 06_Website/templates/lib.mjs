export const e = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

export const money = (cents) => (cents % 100 ? `$${(cents / 100).toFixed(2)}` : `$${cents / 100}`);

export const priceLabel = (design) => (design.variants.length > 1 ? "From " : "") + money(design.from);

const paths = {
  bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>',
  arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.4-4.6 3.2-7 7.5-7s7.1 2.4 7.5 7"/>',
  leaf: '<path d="M20.5 3.500C11 4 4.5 7.5 4.5 13.500c0 3.3 2.2 5.5 5.3 5.5 6.7 0 10-6.5 10.7-15.500Z"/><path d="M3 21.500C6 16 9.5 12 14.5 9"/>',
  blossom: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.200C9 8 8.8 4.2 12 2.500c3.2 1.7 3 5.5 0 7.700Z"/><path d="M12 10.200C9 8 8.8 4.2 12 2.500c3.2 1.7 3 5.5 0 7.700Z" transform="rotate(72 12 12)"/><path d="M12 10.200C9 8 8.8 4.2 12 2.500c3.2 1.7 3 5.5 0 7.700Z" transform="rotate(144 12 12)"/><path d="M12 10.200C9 8 8.8 4.2 12 2.500c3.2 1.7 3 5.5 0 7.700Z" transform="rotate(216 12 12)"/><path d="M12 10.200C9 8 8.8 4.2 12 2.500c3.2 1.7 3 5.5 0 7.700Z" transform="rotate(288 12 12)"/>',
  mountain: '<path d="M1.5 19C6 16.5 8 10 10.5 6.500l1.5 1 1.5-1C16 10 18 16.5 22.5 19"/><path d="m8.5 10.5 2 1.3 1.5-1.3 1.5 1.3 2-1.3"/>',
  box: '<path d="m12 2.5 8.5 4.500v10L12 21.5 3.5 17V7L12 2.500Z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.500v10M7.7 4.800l8.5 4.500V13"/>',
};
export const icon = (name) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

export const img = (image, { alt = "", sizes = "100vw", eager = false } = {}) =>
  `<img src="${e(image.src)}"${image.srcset ? ` srcset="${e(image.srcset)}" sizes="${e(sizes)}"` : ""} width="${image.width}" height="${image.height}" alt="${e(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

// Draws a design on its product: a frame, a bag, a flask or a calendar.
export function visual(design, { format = design.variants[0].format, ...options } = {}) {
  const art = `<div class="art">${img(design.image, { ...options, alt: options.decorative ? "" : altText(design) })}</div>`;
  const shape = {
    framed: art,
    unframed: art,
    wood: art,
    canvas: art,
    metal: art,
    tote: `<svg class="handle" viewBox="0 0 100 46" fill="none" aria-hidden="true"><path d="M27 46C27 14 35 3 50 3s23 11 23 43"/></svg><div class="bag">${art}</div>`,
    flask: `<div class="cap"></div><div class="neck"></div><div class="body">${art}</div>`,
    calendar: `${art}<div class="wire"></div><div class="month">${"<i></i>".repeat(35)}</div>`,
  }[format];
  return `<div class="visual" data-format="${e(format)}"${design.image.width > design.image.height ? ' data-wide' : ""}><div class="shape">${shape}</div></div>`;
}

const altText = (design) =>
  design.image.placeholder ? `Placeholder for ${design.title}. Artwork to come.` : `${design.title}. ${design.brief}`;

// A photo of the product when there is one, otherwise the drawn version.
const shot = (design, sizes) => (design.photos.length ? `<div class="shot">${img(design.photos[0], { sizes })}</div>` : visual(design, { sizes, decorative: true }));

export const card = (design, { sizes = "(min-width: 900px) 24vw, 45vw", level = 3 } = {}) => `
<article class="card">
  <a href="${design.url}">
    ${shot(design, sizes)}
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
    ? `<article class="feature"><a href="${designs[0].url}">${shot(designs[0], "45vw")}<div><h${level}>${e(designs[0].title)}</h${level}><p>${e(designs[0].brief)}</p><p>${e(designs[0].story)}</p><p class="price">${priceLabel(designs[0])}</p></div></a></article>`
    : `<div class="grid three">${designs.map((d) => card(d, { level })).join("")}</div>`;
