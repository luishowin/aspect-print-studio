import * as cart from "./cart.js";
import { setupMenu } from "./menu.js";
import { setupReveal } from "./reveal.js";

const $ = (selector, root = document) => root.querySelector(selector);
// The folder this script is served from, so links work at a domain root or in a subfolder.
const base = new URL(".", import.meta.url).pathname;
let storage = null;
try { storage = window.localStorage; } catch { /* storage is blocked */ }

// Build elements from data without ever parsing it as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c != null));
  return node;
}

function showCount() {
  const badge = $("[data-cart-count]");
  const n = cart.count(cart.read(storage));
  badge.textContent = n;
  badge.parentElement.setAttribute("aria-label", n ? `Cart, ${n} ${n === 1 ? "item" : "items"}` : "Cart, empty");
}

setupMenu($(".menu"));
setupReveal();

// Escape closes an open submenu, until the pointer or focus moves on.
const mainNav = $(".main-nav");
document.addEventListener("keydown", (event) => { if (event.key === "Escape") mainNav.classList.add("dismissed"); });
for (const type of ["pointerover", "focusin"]) mainNav.addEventListener(type, () => mainNav.classList.remove("dismissed"));

const signUp = $("[data-newsletter-preview]");
if (signUp) {
  $("button", signUp).disabled = false;
  signUp.addEventListener("submit", (event) => {
    event.preventDefault();
    $("[data-newsletter-status]").textContent = "Sign-up isn’t connected in this preview, so nothing was sent.";
  });
}

const searchPage = $("[data-search]");
if (searchPage) {
  const box = $("form", searchPage), input = $("input", box), cards = [...searchPage.querySelectorAll("[data-words]")];
  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const item of cards) item.hidden = !words.every((word) => item.dataset.words.includes(word));
    const n = cards.filter((item) => !item.hidden).length;
    $("[data-search-status]").textContent = n ? `${n} ${n === 1 ? "design" : "designs"}` : "Nothing matches. Try a season, a subject or a product.";
  };
  box.hidden = false;
  input.value = new URLSearchParams(location.search).get("q") ?? "";
  input.addEventListener("input", filter);
  box.addEventListener("submit", (event) => event.preventDefault());
  filter();
  input.focus();
}

const form = $("[data-add]");
if (form) {
  const sync = () => {
    const chosen = $("input[name=sku]:checked", form);
    if (!chosen) return;
    $("[data-price]").textContent = chosen.dataset.price;
    $(".gallery .visual").dataset.format = chosen.dataset.format;
  };
  form.addEventListener("change", () => { sync(); $("[data-added]").replaceChildren(); });
  // Browsers can restore the chosen option after Back without firing change.
  window.addEventListener("pageshow", sync);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const sku = new FormData(form).get("sku");
    const before = cart.read(storage);
    const after = cart.add(before, sku);
    const message = $("[data-added]");
    if (!cart.write(storage, after)) {
      message.textContent = "Your browser is blocking storage, so the cart can’t be saved.";
      return;
    }
    const full = cart.count(before) === cart.count(after);
    message.replaceChildren(full ? `That’s the most you can add of this item (${cart.MAX}). ` : "Added. ", el("a", { href: `${base}cart/`, textContent: "View cart" }));
    showCount();
  });
}

let catalogue;
const getCatalogue = async () => {
  if (catalogue) return catalogue;
  const response = await fetch(`${base}catalogue.json`);
  if (!response.ok) throw Error("catalogue unavailable");
  return (catalogue = await response.json());
};

const row = (label, value, total) => el("div", { className: total ? "sum total" : "sum" }, el("span", { textContent: label }), el("span", { textContent: value }));

function cartLine(item, info, change) {
  const step = (label, text, qty, disabled) => {
    const button = el("button", { type: "button", textContent: text, disabled });
    button.setAttribute("aria-label", `${label}: ${info.title}`);
    button.dataset.key = `${item.sku} ${label}`;
    button.addEventListener("click", () => change(item.sku, qty, button.dataset.key));
    return button;
  };
  const remove = step("Remove", "Remove", 0);
  remove.className = "remove";
  return el("li", { className: "line" },
    el("img", { src: info.image, alt: "", width: 96, height: 120 }),
    el("div", {},
      el("h2", {}, el("a", { href: info.url, textContent: info.title })),
      el("p", { textContent: info.variant === "One size" ? info.kind : `${info.kind}. ${info.variant}` }),
      el("div", { className: "qty" }, step("One fewer", "−", item.qty - 1, item.qty === 1), el("output", { textContent: item.qty }), step("One more", "+", item.qty + 1, item.qty >= cart.MAX), remove)),
    el("span", { className: "line-price", textContent: cart.money(info.price * item.qty) }));
}

async function showCart(page, focusKey) {
  const known = await getCatalogue();
  const saved = cart.read(storage);
  const items = cart.clean(saved, known);
  // Forget products that have been withdrawn, so the header count matches.
  const withdrawn = saved.length > items.length;
  if (withdrawn) { cart.write(storage, items); showCount(); }
  const note = withdrawn ? el("p", { className: "draft", textContent: "Something in your cart is no longer available, so we removed it." }) : null;
  if (!items.length) {
    const link = el("a", { className: "button", href: `${base}shop/`, textContent: "Browse the shop" });
    page.replaceChildren(...[note, el("p", { className: "lead", textContent: "Nothing here yet." }), link].filter(Boolean));
    if (focusKey) link.focus();
    return;
  }
  const change = (sku, qty, key) => { cart.write(storage, cart.setQty(items, sku, qty)); showCount(); showCart(page, key); };
  page.replaceChildren(...(note ? [note] : []), el("div", { className: "cart" },
    el("ul", { className: "lines" }, ...items.map((i) => cartLine(i, catalogue[i.sku], change))),
    el("section", { className: "summary" },
      el("h2", { textContent: "Summary" }),
      row("Subtotal", cart.money(cart.subtotal(items, catalogue)), true),
      el("small", { textContent: "Shipping and any tax are worked out at checkout." }),
      el("a", { className: "button", href: `${base}checkout/`, textContent: "Check out" }))));
  if (focusKey) {
    const same = [...page.querySelectorAll("button")].find((b) => b.dataset.key === focusKey && !b.disabled);
    (same ?? $(".lines button:not(:disabled)", page)).focus();
  }
}

async function showSummary(box) {
  const items = cart.clean(cart.read(storage), await getCatalogue());
  if (!items.length) return;
  box.className = "summary";
  box.replaceChildren(
    el("h2", { textContent: "Your order" }),
    ...items.map((i) => row(`${i.qty} × ${catalogue[i.sku].title}${catalogue[i.sku].variant === "One size" ? "" : `, ${catalogue[i.sku].variant}`}`, cart.money(catalogue[i.sku].price * i.qty))),
    row("Subtotal", cart.money(cart.subtotal(items, catalogue)), true));
}

const failed = (box) => () => box.replaceChildren(el("p", { textContent: "We couldn’t load your cart. Check your connection and refresh the page." }));
const cartPage = $("[data-cart-page]");
const checkout = $("[data-checkout-summary]");
if (cartPage) { $("[data-cart-loading]").hidden = false; showCart(cartPage).catch(failed(cartPage)); }
if (checkout) showSummary(checkout).catch(failed(checkout));

showCount();
// Keep other open tabs, and pages restored by Back, in step.
const refresh = () => { showCount(); if (cartPage) showCart(cartPage).catch(failed(cartPage)); };
window.addEventListener("storage", (event) => { if (event.key === cart.KEY || event.key === null) refresh(); });
window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
