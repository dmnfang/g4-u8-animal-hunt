export const $ = (s, el = document) => el.querySelector(s);
export const rand = n => Math.floor(Math.random() * n);
export const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length; i > 1; i--) { const j = rand(i); [a[i - 1], a[j]] = [a[j], a[i - 1]]; }
  return a;
};
export function toggleFullscreen() {
  const d = document, r = d.documentElement;
  d.fullscreenElement ? d.exitFullscreen() : (r.requestFullscreen || r.webkitRequestFullscreen).call(r);
}
/** Centered modal. Returns { el, close }. */
export function modal(inner, cls = '') {
  const el = document.createElement('div');
  el.className = 'modal-overlay';
  el.innerHTML = `<div class="modal ${cls}">${inner}</div>`;
  document.body.append(el);
  return { el, close: () => el.remove() };
}
