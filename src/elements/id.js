let count = 0;
/** Garante um id para ligar elementos por ARIA. */
export function ensureId(el, prefix = "c") {
  if (!el.id) el.id = `${prefix}-${++count}`;
  return el.id;
}

export function define(tag, element) {
  if (!customElements.get(tag)) customElements.define(tag, element);
}
