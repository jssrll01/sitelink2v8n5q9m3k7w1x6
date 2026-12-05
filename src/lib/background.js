import { httpsUrl } from './url.js'
import { backgrounds } from './options.js'
import { esc, color, num, pick } from './safe.js'

const range = n => Array.from({ length: n }, (_, i) => i)
const svg = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'

export function buildBackground(b) {
  const type = pick(b.type, backgrounds, 'solid')
  const stops = b.stops.slice(0, 6).map(s => [color(s.color), num(s.pos, 0, 100, 0)]).sort((x, y) => x[1] - y[1])
  const list = stops.map(([c, p]) => c + ' ' + p + '%').join(',')
  const c = i => stops[i % stops.length][0]
  const angle = num(b.angle, 0, 360, 135)
  const sp = num(b.speed, 0.25, 3, 1)
  const dur = s => (s / sp).toFixed(1) + 's'
  const url = httpsUrl(b.url)
  let base = c(0), html = '', css = ''

  if (type === 'linear') base = `linear-gradient(${angle}deg,${list})`
  if (type === 'radial') base = `radial-gradient(circle at 50% 20%,${list})`
  if (type === 'conic') base = `conic-gradient(from ${angle}deg,${list},${c(0)})`
  if (type === 'animated') {
    html = '<i class="shift"></i>'
    css = `.shift{inset:-100%;background:linear-gradient(${angle}deg,${list});animation:shift ${dur(14)} ease-in-out infinite alternate}@keyframes shift{from{transform:translate(-22%,-22%)}to{transform:translate(22%,22%)}}`
  }
  if (type === 'mesh' || type === 'aurora') {
    html = range(4).map(i => `<i class="blob k${i}"></i>`).join('')
    css = `.blob{width:75vmax;height:75vmax;border-radius:50%;opacity:.8;animation:drift ${dur(16)} ease-in-out infinite alternate}` +
      range(4).map(i => `.k${i}{background:radial-gradient(circle,${c(i + 1)},transparent 65%);left:${[-30, 40, -10, 50][i]}%;top:${[-20, -5, 50, 55][i]}%;animation-delay:-${i * 3}s}`).join('') +
      `@keyframes drift{to{transform:translate(12vw,8vh) scale(1.2)}}` +
      (type === 'aurora' ? '.blob{height:30vmax;width:110vmax;rotate:-20deg}' : '')
  }
  if (['particles', 'stars', 'bubbles'].includes(type)) {
    const n = type === 'stars' ? 60 : 24
    html = range(n).map(i => {
      const size = type === 'stars' ? 1 + i % 3 : type === 'bubbles' ? 18 + (i * 13) % 60 : 4 + i % 6
      return `<i class="dot" style="left:${(i * 37.7) % 100}%;top:${(i * 61.3) % 100}%;width:${size}px;height:${size}px;animation-delay:-${(i * 1.7) % 12}s"></i>`
    }).join('')
    base = `linear-gradient(${angle}deg,${list})`
    css = type === 'stars'
      ? `.dot{border-radius:50%;background:#fff;animation:twinkle ${dur(3)} ease-in-out infinite alternate}@keyframes twinkle{to{opacity:.1;transform:scale(.5)}}`
      : `.dot{border-radius:50%;background:rgba(255,255,255,.35);animation:rise ${dur(type === 'bubbles' ? 18 : 12)} linear infinite}@keyframes rise{from{transform:translateY(60vh);opacity:0}30%{opacity:1}to{transform:translateY(-60vh);opacity:0}}` +
        (type === 'bubbles' ? '.dot{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.5)}' : '')
  }
  if (type === 'waves') {
    html = range(3).map(i => `<i class="wave w${i}"></i>`).join('')
    css = `.wave{left:0;bottom:0;width:200%;height:34vh;background-size:50% 100%;animation:roll ${dur(14)} linear infinite}` +
      range(3).map(i => `.w${i}{background-image:${svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" preserveAspectRatio="none"><path fill="${c(i + 1)}" fill-opacity=".6" d="M0 20Q25 ${i * 6} 50 20T100 20V40H0Z"/></svg>`)};height:${40 - i * 9}vh;animation-duration:${dur(18 - i * 4)}}`).join('') +
      '@keyframes roll{to{transform:translateX(-50%)}}'
  }
  if (type === 'grid') {
    html = '<i class="lines"></i>'
    css = `.lines{inset:-40px;background-image:linear-gradient(${c(1)} 1px,transparent 1px),linear-gradient(90deg,${c(1)} 1px,transparent 1px);background-size:40px 40px;animation:pan ${dur(6)} linear infinite}@keyframes pan{to{transform:translate(40px,40px)}}`
  }
  if (type === 'noise') {
    base = `linear-gradient(${angle}deg,${list})`
    html = '<i class="grain"></i>'
    css = `.grain{inset:0;opacity:.3;background-image:${svg('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence baseFrequency=".8" numOctaves="3"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>')}}`
  }
  if (type === 'image' && url) html = `<img class="media" data-opt alt="" src="${esc(url)}" style="display:block">`
  if (type === 'video' && url) html = `<video class="media" autoplay muted loop playsinline src="${esc(url)}"></video>`

  const blur = num(b.blur, 0, 30, 0)
  css += `.bg{background:${base}}` + (blur ? `.bg{filter:blur(${blur}px);inset:-${blur * 2}px}` : '') +
    `.bg-over{background:${color(b.overlay, '#000000')};opacity:${num(b.opacity, 0, 90, 0) / 100}}`
  return { html: `<div class="bg" aria-hidden="true">${html}</div><div class="bg-over"></div>`, css }
}
