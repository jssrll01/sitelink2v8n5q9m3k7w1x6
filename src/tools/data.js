import { defaults, normalize } from '../store/defaults.js'

export const palettes = [
  ['Violet', ['#171238', '#4b2a8f', '#0b4f6c'], '#7c5cff'], ['Sunset', ['#42103a', '#a32f52', '#b85a16'], '#ffb347'],
  ['Ocean', ['#031b34', '#075985', '#0f766e'], '#22d3ee'], ['Forest', ['#06180f', '#14532d', '#3f6212'], '#a3e635'],
  ['Mono', ['#0a0a0a', '#262626', '#404040'], '#ffffff'], ['Candy', ['#4a044e', '#9d174d', '#3730a3'], '#f9a8d4']
]
export const templates = [
  ['Creator', 'bubbles', 'particles', 'glass', 'modern'], ['Developer', 'terminal', 'grid', 'outline', 'mono'],
  ['Writer', 'magazine', 'noise', 'outline', 'editorial'], ['Gamer', 'cyber', 'stars', 'neon', 'tech']
]
export const paint = (s, [, colors, accent]) => ({
  ...s,
  background: { ...s.background, stops: colors.map((color, i) => ({ color, pos: i * 50 })) },
  style: { ...s.style, accent, text: '#ffffff' }
})

function clean(value, base) {
  if (Array.isArray(base)) return Array.isArray(value) ? value : base
  if (base && typeof base === 'object') {
    const v = value && typeof value === 'object' ? value : {}
    return Object.fromEntries(Object.keys(base).map(k => [k, clean(v[k], base[k])]))
  }
  return typeof value === typeof base ? value : base
}
const items = list => (Array.isArray(list) ? list : []).filter(x => x && typeof x === 'object').map(x =>
  Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['hidden', 'confirm', 'fresh'].includes(k) ? !!v : String(v ?? '')])))

export function parseProject(text) {
  if (text.length > 1000000) throw new Error('File is too large')
  const d = JSON.parse(text)
  if (!d || d.version !== 1 || !d.profile) throw new Error('Not a sitelink project')
  const out = { ...clean(d, defaults), toggles: {}, extra: {} }
  for (const k of ['toggles', 'extra']) {
    for (const [name, v] of Object.entries(d[k] || {})) if (['string', 'boolean'].includes(typeof v)) out[k][name] = v
  }
  for (const k of ['info', 'socials', 'links', 'blocks']) out[k] = items(d[k])
  out.background.stops = out.background.stops.filter(s => s && typeof s === 'object')
  return normalize(out)
}

function lum(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
