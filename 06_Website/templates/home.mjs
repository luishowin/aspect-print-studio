import { card, e, icon, img, visual } from "./lib.mjs";

// The placeholder room. Replaced entirely when artwork/home-hero.jpg exists.
function room(designs) {
  const [first, second] = designs;
  const frame = (d, x, y, w, h, mat) =>
    `<g><path d="M${x + 10} ${y + 16}h${w}v${h}h-${w}z" fill="#33402f" opacity=".2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3A2E25"/><rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" fill="#FBF9F3"/><image href="${e(d.image.src)}" x="${x + mat}" y="${y + mat}" width="${w - mat * 2}" height="${h - mat * 2}" preserveAspectRatio="xMidYMid slice"/></g>`;
  return `<svg class="room" viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs><linearGradient id="wall" x1="0" x2="1"><stop stop-color="#D9E1D6"/><stop offset="1" stop-color="#BFCCBC"/></linearGradient><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#B98355"/><stop offset="1" stop-color="#96633B"/></linearGradient><linearGradient id="clay" x1="0" x2="1"><stop stop-color="#6B7768"/><stop offset=".45" stop-color="#48534A"/><stop offset="1" stop-color="#2C352F"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#wall)"/>
<path d="M560 0h330L1500 900h-400zM980 0h150l640 900h-190z" fill="#F7F4ED" opacity=".42"/>
${frame(first, 905, 116, 384, 496, 52)}
${frame(second, 1338, 250, 218, 284, 32)}
<rect x="790" y="752" width="810" height="148" fill="url(#wood)"/><rect x="772" y="732" width="828" height="24" fill="#C99566"/><path d="M790 756h810v12H790z" fill="#5d3a1f" opacity=".35"/><path d="M1190 768v132" stroke="#6d4526" stroke-width="3" opacity=".6"/>
<g fill="none" stroke="#4A3527" stroke-linecap="round"><path d="M1440 610C1436 540 1468 470 1528 420M1444 560c-16-40-44-62-74-78M1456 506c20-12 52-18 84-14" stroke-width="5"/></g>
<g fill="#B5533C">${[[1528, 420], [1500, 444], [1476, 474], [1370, 482], [1396, 498], [1420, 522], [1540, 492], [1508, 493], [1458, 512], [1546, 404], [1354, 466]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${13 - (i % 3) * 2}" ry="${9 - (i % 2) * 2}" transform="rotate(${i * 47} ${x} ${y})"/>`).join("")}</g>
<path d="M1416 600h50c2 22 46 38 46 80 0 30-18 48-32 54h-78c-14-6-32-24-32-54 0-42 44-58 46-80z" fill="url(#clay)"/><ellipse cx="1441" cy="600" rx="25" ry="6" fill="#222a24"/>
<rect x="960" y="712" width="210" height="20" rx="2" fill="#E9E3D4"/><rect x="976" y="692" width="180" height="20" rx="2" fill="#5B7165"/><path d="M1010 664h112c-6 20-24 28-56 28s-50-8-56-28z" fill="#8A5A36"/>
</svg>`;
}

export function home(site) {
  const { designs, categories, collections, journal, hero } = site;
  const wall = designs.filter((d) => d.category.slug === "wall-art");
  const byId = new Map(designs.map((d) => [d.id, d]));
  const byCategory = (slug) => designs.find((d) => d.category.slug === slug);
  return `
<section class="hero">
  ${hero ? img(hero, { alt: "", eager: true }) : room(wall.length > 4 ? [wall[0], wall[4]] : [wall[0], wall[0]])}
  <div class="wrap"><div class="hero-text"><h1>Elevate your space.</h1><p>Art and everyday objects inspired by the places, seasons and crafts of Japan.</p><a class="button" href="/shop/wall-art/">Shop wall art</a></div></div>
</section>

<section class="band wrap">
  <div class="section-head"><h2>Start with the wall</h2><a class="more" href="/shop/wall-art/">All wall art ${icon("arrow")}</a></div>
  <div class="grid three">${wall.slice(1, 4).map((d) => card(d, { sizes: "(min-width: 900px) 18vw, 45vw" })).join("")}</div>
</section>

<section class="band wrap">
  <div class="section-head"><h2>Then live with it</h2></div>
  <div class="tiles">${categories
    .filter((c) => c.slug !== "wall-art" && byCategory(c.slug))
    .map((c) => `<a class="tile" href="/shop/${c.slug}/">${visual(byCategory(c.slug), { decorative: true, sizes: "30vw" })}<div><h3>${e(c.name)}</h3><p>${e(c.line)}</p></div></a>`)
    .join("")}</div>
</section>

<section class="themes"><div class="wrap">
  <h2>Five ways into Japan</h2>
  <ul>${collections.map((c) => `<li><a href="/collections/${c.slug}/"><span>${e(c.name)}</span><small>${e(c.line)}</small>${icon("arrow")}</a></li>`).join("")}</ul>
</div></section>

<section class="band wrap story">
  <div><h2>Made for living with</h2></div>
  <div><p class="lead">Japan is a broad source of creative material, not a narrow visual formula. We look to its working landscapes, its markets, its mended cloth and its weather.</p><p>The range is small on purpose. Every piece is printed when you order it, so nothing sits in a warehouse waiting to be wanted.</p><a class="more" href="/our-story/">Read our story ${icon("arrow")}</a></div>
</section>

${journal.length ? `<section class="band wrap">
  <div class="section-head"><h2>From the journal</h2><a class="more" href="/journal/">All articles ${icon("arrow")}</a></div>
  <div class="posts">${journal.map((post) => postCard(post, byId)).join("")}</div>
</section>` : ""}`;
}

export const postCard = (post, byId, level = 3) => {
  const design = byId.get(post.design);
  return `<article class="post"><a href="/journal/${post.slug}/">${design ? `<div class="post-image">${img(design.image, { sizes: "(min-width: 800px) 45vw, 92vw" })}</div>` : ""}<p class="topic">${e(post.topic)}</p><h${level}>${e(post.title)}</h${level}><p>${e(post.summary)}</p></a></article>`;
};
