const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => map[c])
export const color = (v, d = '#222222') => /^#[0-9a-f]{6}$/i.test(v) ? v : d
export const num = (v, min, max, d) => Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Number(v))) : d
export const pick = (v, list, d) => list.includes(v) ? v : d
