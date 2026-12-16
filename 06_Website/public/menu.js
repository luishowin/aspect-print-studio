// Full-screen mobile menu. It grows out of the button and shrinks back into it.
// Built on <details>, so it still opens and closes without JavaScript.
export function setupMenu(menu) {
  const button = menu.querySelector("summary");
  const panel = menu.querySelector("nav");
  const header = menu.closest("header");
  const root = document.documentElement;
  const behind = [...document.body.children, ...menu.parentElement.children].filter((node) => !node.contains(menu) && node.tagName !== "SCRIPT");
  const isOpen = () => menu.classList.contains("is-open");
  menu.dataset.enhanced = "";

  // The circle starts at the middle of the button and reaches the farthest corner.
  function setOrigin() {
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    for (const [name, value] of [["--x", x], ["--y", y], ["--reach", Math.ceil(reach)], ["--bar", header.getBoundingClientRect().top]])
      panel.style.setProperty(name, `${value}px`);
  }
  function settle() {
    menu.open = false;
    root.classList.remove("menu-open");
  }
  function open() {
    menu.open = true;
    root.classList.add("menu-open");
    setOrigin();
    panel.getBoundingClientRect(); // commit the closed state so the change animates
    menu.classList.add("is-open");
    for (const node of behind) node.inert = true;
  }
  async function close({ instant = false } = {}) {
    if (!menu.open) return;
    for (const node of behind) node.inert = false;
    menu.classList.remove("is-open");
    if (instant) return settle();
    await Promise.allSettled(panel.getAnimations().map((animation) => animation.finished));
    if (!isOpen()) settle(); // it may have been reopened on the way
  }

  button.addEventListener("click", (event) => {
    event.preventDefault();
    isOpen() ? close() : open();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) { close(); button.focus(); }
  });
  addEventListener("resize", () => {
    if (!menu.open) return;
    if (!button.getClientRects().length) close({ instant: true }); // now wide enough for the main navigation
    else setOrigin();
  });
  // Back can restore the page exactly as it was left, with the menu open.
  addEventListener("pageshow", (event) => { if (event.persisted) close({ instant: true }); });
}
