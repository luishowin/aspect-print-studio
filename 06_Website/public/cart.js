// Cart rules. The cart holds SKUs and quantities only; prices always come from the catalogue.
export const KEY = "aspect-cart";
export const MAX = 20;

export function clean(items, catalogue) {
  const merged = new Map();
  for (const item of Array.isArray(items) ? items : []) {
    const qty = Math.floor(Number(item?.qty));
    if (typeof item?.sku !== "string" || !(qty > 0)) continue;
    if (catalogue && !Object.hasOwn(catalogue, item.sku)) continue;
    merged.set(item.sku, Math.min(MAX, (merged.get(item.sku) ?? 0) + qty));
  }
  return [...merged].map(([sku, qty]) => ({ sku, qty }));
}
export const add = (items, sku, qty = 1) => clean([...clean(items), { sku, qty }]);
export const setQty = (items, sku, qty) => clean(items).flatMap((i) => (i.sku !== sku ? [i] : qty > 0 ? [{ sku, qty: Math.min(MAX, Math.floor(qty)) }] : []));
export const count = (items) => clean(items).reduce((n, i) => n + i.qty, 0);
export const subtotal = (items, catalogue) => clean(items, catalogue).reduce((n, i) => n + catalogue[i.sku].price * i.qty, 0);
export const money = (cents) => (cents % 100 ? `$${(cents / 100).toFixed(2)}` : `$${cents / 100}`);

export function read(storage) {
  try { return clean(JSON.parse(storage.getItem(KEY))); } catch { return []; }
}
// Returns false when the browser refuses to save, so the page can say so.
export function write(storage, items) {
  try { storage.setItem(KEY, JSON.stringify(items)); return true; } catch { return false; }
}
