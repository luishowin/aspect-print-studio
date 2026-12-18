import { e, group, img, prose } from "./lib.mjs";
import { pageHead } from "./layout.mjs";
import { islands, postCard, postImage } from "./home.mjs";

const draft = (site, text) => (site.live ? "" : `<p class="draft">${text}</p>`);

export const story = (site) => `
${pageHead("Our Story", "ASPECT makes art and functional objects that bring the character of Japan into everyday rooms.")}
<div class="story-band"><img src="/assets/aspect-mark-ivory.svg" alt="" width="420" height="200"></div>
<article class="wrap prose">
<h2>A wide view</h2>
<p>An aspect is a way of looking at something. It is also the direction a window or a hillside faces. Both meanings suit what we do.</p>
<p>We look at Japan through its seasons. Blossom in spring, hydrangeas in the early-summer rain, maple in autumn, snow on the pines in winter. Some of our subjects are famous, like Mount Fuji and Hokusai’s wave. We try to give them the same attention as a single branch.</p>
<h2>How we work</h2>
<p>Each design starts with research into the subject and what it means to the people who know it best. Then comes a brief, the artwork, and a check for accuracy as well as beauty. We’ll say how each piece was made, including when digital or AI-assisted tools played a part.</p>
<p>We adapt the composition for each object. A drawing made for a frame rarely suits a tote bag without being redrawn.</p>
<h2>Fewer, better</h2>
<p>We keep the range small and print each item when it’s ordered. Art for the wall comes first. Bags and calendars join it only when the artwork belongs there.</p>
<p><a class="button quiet" href="/collections/">See the collections</a></p>
</article>`;

const ISLANDS = "the-art-islands";
export function inspirations(site) {
  const lead = site.journal.some((p) => p.slug === ISLANDS);
  const rest = site.journal.filter((p) => p.slug !== ISLANDS);
  return (
    pageHead("Inspirations", "Places, seasons, crafts and practical notes on living with art.") +
    (lead ? islands(site, { href: `/inspirations/${ISLANDS}/`, label: "Read the article" }) : "") +
    (rest.length ? `<div class="wrap posts shelf">${rest.map((p) => postCard(p, site, 2)).join("")}</div>` : "")
  );
}

export function post(site, p) {
  const design = site.designs.find((d) => d.id === p.design);
  const image = postImage(p, site);
  return `<article>
<header class="page-head wrap article-head"><p class="topic">${e(p.topic)}</p><h1>${e(p.title)}</h1><p>${e(p.summary)}</p></header>
${image ? `<div class="wrap"><div class="article-image">${img(image, { sizes: "92vw", eager: true })}</div></div>` : ""}
<div class="wrap prose">${p.status === "approved" ? "" : draft(site, "Draft article. Check the facts and wording before publishing.")}${prose(p.body)}</div>
</article>
${design ? `<section class="band wrap"><div class="section-head"><h2>Related design</h2></div>${group([design])}</section>` : ""}`;
}

export const policy = (site, p) =>
  pageHead(p.title, p.summary) + `<article class="wrap prose">${draft(site, "Draft policy. The highlighted gaps need a decision before launch.")}${prose(p.body)}</article>`;

export function contact(site) {
  const b = site.business;
  return (
    pageHead("Contact", "Questions about a design, an order or anything else.") +
    `<article class="wrap prose">${
      b.email
        ? `<p class="lead"><a href="mailto:${e(b.email)}">${e(b.email)}</a></p><p>${e(b.replyTime)}</p><p>${e(b.legalName)}<br>${e(b.address)}</p>`
        : prose(["[[Add the support email address, reply time, legal business name and postal address in business.json.]]"])
    }<h2>Before you write</h2><p>For an order, include the order number. If something arrived damaged, add a photo of the item and its packaging.</p><p><a href="/shipping/">Shipping</a>, <a href="/returns/">returns</a> and <a href="/privacy/">privacy</a> may already have the answer.</p></article>`
  );
}

export const notFound = () =>
  pageHead("We can’t find that page", "It may have moved, or the address may be mistyped.", '<p><a class="button" href="/shop/">Go to the shop</a></p>');
