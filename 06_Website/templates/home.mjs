import { e, icon, img, visual } from "./lib.mjs";

const PROMISES = [
  ["leaf", "Curated designs", "Inspired by Japanese aesthetics"],
  ["blossom", "Seasonal collections", "New designs for every season"],
  ["mountain", "Thoughtful products", "Art, calendars and lifestyle pieces"],
  ["box", "Printed on demand", "High-quality, sustainable production"],
];
const SEASONS = ["spring", "summer", "autumn", "winter"];

export function home(site) {
  const { designs, categories, collections, images } = site;
  const seasons = SEASONS.map((slug) => collections.find((c) => c.slug === slug)).filter(Boolean);
  return `
<section class="hero">
  ${images["home-hero"] ? img(images["home-hero"], { eager: true }) : ""}
  <div class="hero-text"><p class="eyebrow">The spring collection</p><h1>The Quiet Bloom</h1><p>Art and lifestyle pieces inspired by Japan’s spring landscapes, where nature, art and renewal meet.</p><a class="button clay" href="${seasons.some((c) => c.slug === "spring") ? "/collections/spring/" : "/collections/"}">Explore the Collection ${icon("arrow")}</a></div>
</section>

<ul class="promises">${PROMISES.map(([name, title, line]) => `<li>${icon(name)}<div><strong>${title}</strong><span>${line}</span></div></li>`).join("")}</ul>

<section class="panel seasons">
  <div class="center-head"><p class="eyebrow">Explore our seasonal collections</p><h2>Art for Every Season</h2><p>Four seasonal collections, inspired by the natural beauty and cultural richness of Japan.</p></div>
  <div class="season-grid">${seasons.map((c) => seasonCard(c, seasonImage(site, c))).join("")}</div>
</section>

<section class="panel">
  <h2 class="label">Shop by category</h2>
  <div class="category-grid">${categories
    .map((c) => {
      const list = designs.filter((d) => d.category === c);
      const design = list.find((d) => d.photos.length) ?? list[0];
      return `<a class="category" href="/shop/${c.slug}/"><div class="category-image">${design.photos.length ? img(design.photos[0], { sizes: "(min-width: 861px) 19vw, 46vw" }) : visual(design, { decorative: true, sizes: "19vw" })}</div><h3>${e(c.name)} ${icon("arrow")}</h3></a>`;
    })
    .join("")}</div>
</section>

${islands(site)}

${newsletter(site)}`;
}

const seasonImage = (site, c) => site.images[`season-${c.slug}`] ?? site.designs.find((d) => d.collection === c).image;

const seasonCard = (c, image) =>
  `<a class="season" href="/collections/${c.slug}/"><div class="season-image">${img(image, { sizes: "(min-width: 861px) 24vw, 46vw" })}</div><div class="season-text"><h3>${e(c.name)} <span aria-hidden="true">—</span> <span lang="ja-Latn">${e(c.native)}</span></h3><p>${e(c.mood)}</p>${icon("arrow")}</div></a>`;

export const islands = (site, { level = 2, href = "/inspirations/", label = "Discover the Inspirations" } = {}) => `<section class="islands">
  ${site.images["art-islands"] ? img(site.images["art-islands"], { alt: "A yellow pumpkin sculpture with black dots on a pier, with calm sea and distant islands behind it." }) : ""}
  <div class="islands-text"><p class="eyebrow">Regional inspirations</p><h${level}>The Art Islands</h${level}><p>From the contemporary art of Naoshima to the textile traditions of Amami Ōshima, our collections also draw from Japan’s distinctive regional identities.</p><a class="button" href="${href}">${label} ${icon("arrow")}</a></div>
</section>`;

// Without a sign-up address the form sends nothing, so a public build leaves it out.
function newsletter({ business, images, live }) {
  if (live && !business.newsletter) return "";
  return `<section class="newsletter">
  ${images["sakura-sprig"] ? img(images["sakura-sprig"], { sizes: "260px" }) : ""}
  <div><p class="eyebrow">Join our community</p><h2>Be the first to know</h2><p>Seasonal collections, new designs and inspiration from Japan.</p></div>
  <form method="post"${business.newsletter ? ` action="${e(business.newsletter)}"` : " data-newsletter-preview"}>
    <label class="sr" for="newsletter-email">Email address</label>
    <input id="newsletter-email" type="email" name="email" placeholder="Enter your email" autocomplete="email" required>
    <button class="button sage" type="submit"${business.newsletter ? "" : " disabled"}>Subscribe</button>
    <p role="status" data-newsletter-status></p>
  </form>
</section>`;
}

export const postCard = (post, site, level = 3) => {
  const image = postImage(post, site);
  return `<article class="post"><a href="/inspirations/${post.slug}/">${image ? `<div class="post-image">${img(image, { sizes: "(min-width: 800px) 45vw, 92vw" })}</div>` : ""}<p class="topic">${e(post.topic)}</p><h${level}>${e(post.title)}</h${level}><p>${e(post.summary)}</p></a></article>`;
};

// An article uses its own site image when it has one, or else its design.
export const postImage = (post, site) => site.images[post.image] ?? site.designs.find((d) => d.id === post.design)?.image;
