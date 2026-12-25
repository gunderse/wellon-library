// Small tooled emblems for spines and the open book, drawn in the book's tooling colour.
export function emblem(kind, color) {
  const s = `fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  const f = `fill="${color}"`;
  const body = {
    oak: `<path ${s} d="M32 58V38M32 44l-8-6M32 42l7-7"/><path ${s} d="M32 36c-14 0-20-8-16-16 2-6 8-8 12-7 2-5 10-6 13-1 6-1 11 4 9 10 4 6-2 14-18 14z"/><path ${s} d="M26 58h12"/>`,
    fire: `<path ${s} d="M32 12c4 8 12 12 12 22a12 12 0 0 1-24 0c0-6 4-9 6-14 2 4 4 6 6 6 0-6-2-10 0-14z"/><path ${s} d="M12 52h40M16 58h32"/>`,
    candle: `<path ${s} d="M14 58V26a18 18 0 0 1 36 0v32z"/><rect ${s} x="27" y="34" width="10" height="20"/><path ${f} d="M32 22c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z"/>`,
    shield: `<path ${s} d="M32 8l20 8v14c0 14-9 23-20 28C21 53 12 44 12 30V16z"/><path ${s} d="M32 14l-4 12 6 8-5 12"/><path ${s} d="M8 56L56 8"/>`,
    domino: `<rect ${s} x="18" y="6" width="28" height="52" rx="5"/><path ${s} d="M18 32h28"/><circle ${f} cx="26" cy="16" r="3"/><circle ${f} cx="38" cy="24" r="3"/><circle ${f} cx="32" cy="45" r="3"/>`,
    seal: `<circle ${s} cx="32" cy="34" r="16"/><path ${s} d="M24 18l-6-12M40 18l6-12"/><path ${s} d="M26 34l4 4 8-8"/>`,
    keep: `<path ${s} d="M18 58V22h-4V12h8v6h6v-6h8v6h6v-6h8v10h-4v36z"/><path ${s} d="M28 58V46a4 4 0 0 1 8 0v12"/><path ${s} d="M10 58h44"/><path ${s} d="M32 4v8M32 4l8 3-8 3"/>`,
    quill: `<path ${s} d="M50 8C30 14 18 30 14 56M50 8c-2 16-14 30-30 36M50 8C44 22 34 30 22 34"/>`
  }[kind] || '';
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}
