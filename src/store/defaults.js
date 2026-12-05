export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const defaults = {
  version: 1,
  theme: 'dark',
  layout: 'classic',
  toggles: {},
  profile: { name: '', username: '', headline: '', bio: '', pronouns: '', occupation: '', company: '', location: '', address: '' },
  photo: { url: '', shape: 'circle', size: 112, border: 3, glow: false, ring: false },
  background: { type: 'linear', stops: [{ color: '#171238', pos: 0 }, { color: '#4b2a8f', pos: 50 }, { color: '#0b4f6c', pos: 100 }], angle: 135, url: '', blur: 0, overlay: '#000000', opacity: 20, speed: 1 },
  style: { social: 'brand', font: 'modern', text: '#ffffff', accent: '#7c5cff', shape: 'rounded', fill: 'glass', radius: 16, shadow: 12, spacing: 12, align: 'center' },
  anim: { entrance: 'fade', text: 'none', button: 'lift', speed: 1 },
  info: [], socials: [], links: [], blocks: []
}

export function normalize(data) {
  const d = data && typeof data === 'object' ? data : {}
  const list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object').map(x => ({ ...x, id: x.id || uid() })) : []
  const merge = k => ({ ...defaults[k], ...d[k] })
  const background = merge('background')
  if (!Array.isArray(background.stops) || background.stops.length < 2) background.stops = defaults.background.stops
  return {
    ...defaults, ...d,
    profile: merge('profile'), toggles: merge('toggles'), photo: merge('photo'), style: merge('style'), anim: merge('anim'), background,
    info: list(d.info), socials: list(d.socials), links: list(d.links), blocks: list(d.blocks)
  }
}
