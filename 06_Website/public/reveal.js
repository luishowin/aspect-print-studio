// Scroll reveal. Only content that starts below the screen is hidden, so nothing
// visible flickers, and without JavaScript everything is simply there.
const TARGETS = [
  ".section-head", ".center-head", ".season", ".category", ".islands-text", ".grid > .card", ".feature", ".post", ".collection", ".shelf > h2",
  ".subject h2", ".subject h2 + div", ".story-band img", ".gallery > img",
].join(",");
const STEP = 90; // ms between neighbors
const LONGEST_WAIT = 450;

export function setupReveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const waiting = new Set([...document.querySelectorAll(TARGETS)].filter((node) => node.getBoundingClientRect().top > innerHeight));
  const show = (node) => { waiting.delete(node); observer.unobserve(node); node.classList.remove("waiting"); };

  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
      show(target);
      target.animate([{ opacity: 0, translate: "0 32px" }, { opacity: 1, translate: "0 0" }], {
        duration: 750, delay: Math.min(i * STEP, LONGEST_WAIT), easing: "cubic-bezier(.22,.8,.3,1)", fill: "backwards",
      });
    });
  }, { rootMargin: "0px 0px -7% 0px" });

  for (const node of waiting) { node.classList.add("waiting"); observer.observe(node); }
  addEventListener("beforeprint", () => [...waiting].forEach(show));
  // Keyboard focus can land on something before it has scrolled into range.
  document.addEventListener("focusin", (event) => { for (const node of waiting) if (node.contains(event.target)) show(node); });
}
