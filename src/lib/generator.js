import { safeUrl, httpsUrl } from './url.js'
import { platforms, detectPlatform } from './platforms.js'
import { icon } from './icons.js'
import { proCss } from './proCss.js'
import { esc, color, num, pick } from './safe.js'
import * as o from './options.js'
import { baseCss, layoutCss, motionCss } from './pageCss.js'
import { buildBackground } from './background.js'
import { runtimeJs } from './runtime.js'

const link = (url, inner, cls = 'btn') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`

function embedUrl(value) {
  const v = httpsUrl(value)
  if (!v) return ''
  const u = new URL(v), host = u.hostname.replace(/^www\./, '')
  let id = ''
  if (host === 'youtu.be') id = u.pathname.slice(1)
  if (host === 'youtube.com' || host === 'm.youtube.com') id = u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1] || ''
  if (/^[\w-]{11}$/.test(id)) return 'https://www.youtube-nocookie.com/embed/' + id
  const s = host === 'open.spotify.com' && u.pathname.match(/\/(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/)
  return s ? `https://open.spotify.com/embed/${s[1]}/${s[2]}` : ''
}

function nameHtml(name, mode) {
  let n = 0
  if (mode !== 'words' && mode !== 'wave') return `<span class="name" aria-hidden="true">${esc(name)}</span>`
  const words = name.trim().split(/\s+/).map(w => mode === 'words'
    ? `<span class="word" style="--n:${n++}">${esc(w)}</span>`
    : `<span class="word">${Array.from(w).map(ch => `<span class="char" style="--n:${n++}">${esc(ch)}</span>`).join('')}</span>`)
  return `<span class="name" aria-hidden="true">${words.join(' ')}</span>`
}

export function buildParts(state) {
  const { profile: p, photo, style: s, anim } = state
  const layout = pick(state.layout, o.layouts.map(l => l[0]), 'classic')
  const textAnim = pick(anim.text, o.textAnims, 'none')
  const visible = list => list.filter(x => !x.hidden)
  let i = 0
  const item = html => html ? `<div class="item" style="--i:${i++}">${html}</div>` : ''
  const sec = (cls, html) => html ? `<section class="sec ${cls}">${html}</section>` : ''

  const src = httpsUrl(photo.url)
  const radius = { circle: '50%', rounded: '24%', square: '0' }[photo.shape] || '50%'
  const size = num(photo.size, 64, 200, 112)
  const img = src ? `<img class="photo${photo.glow ? ' glow' : ''}${photo.ring ? ' ring' : ''}" data-opt src="${esc(src)}" alt="" style="width:${size}px;height:${size}px;border-radius:${radius};border-width:${num(photo.border, 0, 10, 3)}px">` : ''
  const meta = [p.pronouns, p.occupation, p.company, p.location].filter(v => v?.trim()).map(v => `<span>${esc(v)}</span>`).join('')
  const intro = [
    p.name.trim() && `<h1 aria-label="${esc(p.name)}">${nameHtml(p.name, textAnim)}</h1>`,
    p.username.trim() && `<p>@${esc(p.username.replace(/^@/, ''))}</p>`,
    p.headline.trim() && `<p><strong>${esc(p.headline)}</strong></p>`,
    meta && `<div class="meta">${meta}</div>`,
    p.bio.trim() && `<p class="pre">${esc(p.bio)}</p>`,
    p.address.trim() && `<p class="pre">${icon('address')} ${esc(p.address)}</p>`
  ].filter(Boolean).map(item).join('')
  const head = img || intro ? `<header class="head">${img}${intro ? `<div class="intro head-text sec-text">${intro}</div>` : ''}</header>` : ''

  const info = visible(state.info).filter(x => x.value?.trim()).map(x => {
    const v = x.value.trim()
    const href = x.type === 'email' ? safeUrl('mailto:' + v) : x.type === 'phone' ? safeUrl('tel:' + v.replace(/[^\d+]/g, '')) : x.type === 'website' ? safeUrl(v) : ''
    const label = x.label || x.type.charAt(0).toUpperCase() + x.type.slice(1)
    return item(`<div class="info">${icon(x.type)}<div><small>${esc(label)}</small>${href ? link(href, esc(v), '') : `<span class="pre">${esc(v)}</span>`}</div></div>`)
  }).join('')

  const socials = visible(state.socials).filter(x => safeUrl(x.url)).map(x =>
    item(link(safeUrl(x.url), `${icon(x.platform)}<span class="label">${esc(platforms[x.platform]?.[0] || 'Link')}</span>`, 'btn social c-' + (platforms[x.platform] ? x.platform : 'custom')))).join('')

  const links = visible(state.links).filter(x => x.title?.trim() && safeUrl(x.url)).map(x => {
    const thumb = httpsUrl(x.thumb)
    const hl = pick(x.highlight, ['pulse', 'shine', 'glow', 'trace'], '')
    return item(link(safeUrl(x.url),
      (thumb ? `<img class="thumb" data-opt src="${esc(thumb)}" alt="">` : '') +
      icon(detectPlatform(x.url) || 'link') +
      `<span class="btn-text">${esc(x.title)}${x.description ? `<small>${esc(x.description)}</small>` : ''}</span>`,
      'btn' + (hl ? ' hl-' + hl : '')))
  }).join('')

  const blocks = visible(state.blocks).map(b => {
    const c = (b.content || '').trim()
    if (b.type === 'divider') return item('<hr>')
    if (!c) return ''
    if (b.type === 'header') return item(`<h2>${esc(c)}</h2>`)
    if (b.type === 'text') return item(`<p class="pre">${esc(c)}</p>`)
    if (b.type === 'image') return httpsUrl(c) ? item(`<img class="shot" data-opt src="${esc(httpsUrl(c))}" alt="">`) : ''
    if (b.type === 'embed') return embedUrl(c) ? item(`<button type="button" class="btn" data-embed="${esc(embedUrl(c))}">${icon('play')}<span>Load media</span></button>`) : ''
    if (b.type === 'faq') return b.title?.trim() ? item(`<details><summary>${esc(b.title)}</summary><p class="pre">${esc(c)}</p></details>`) : ''
    if (b.type === 'skills') return item(`<div class="tags">${c.split(',').filter(t => t.trim()).map(t => `<span>${esc(t.trim())}</span>`).join('')}</div>`)
    return ''
  }).join('')

  const content = sec('s-info', info) + sec('s-socials', socials && `<nav class="socials so-${pick(s.social, o.socialStyles, 'brand')}">${socials}</nav>`) + sec('s-links', links) + sec('s-blocks', blocks)

  const align = pick(s.align, o.aligns, 'center')
  const flex = { left: 'flex-start', center: 'center', right: 'flex-end' }[align]
  const pm = { left: '0 auto 0 0', center: '0 auto', right: '0 0 0 auto' }[align]
  const shape = pick(s.shape, o.shapes, 'rounded')
  const r = shape === 'pill' ? 99 : shape === 'square' ? 0 : num(s.radius, 0, 40, 16)
  const accent = color(s.accent, '#7c5cff')
  const [R, G, B] = [1, 3, 5].map(k => parseInt(accent.slice(k, k + 2), 16))
  const on = R * 0.299 + G * 0.587 + B * 0.114 > 150 ? '#111111' : '#ffffff'
  const [fh, fb] = o.fonts[s.font] || o.fonts.modern
  const bg = buildBackground(state.background)
  const vars = `:root{--t:${color(s.text, '#ffffff')};--a:${accent};--on:${on};--r:${r}px;--sh:${num(s.shadow, 0, 30, 12) / 2}px;--gap:${num(s.spacing, 4, 32, 12)}px;--al:${align};--jc:${flex};--pm:${pm};--fh:${fh};--fb:${fb};--sp:${num(anim.speed, 0.5, 2, 1)}}`

  const mark = `<footer class="mark">Made with SiteLink © ${new Date().getFullYear()}</footer>`
  const body = `${bg.html}<main class="sl">${head}${content ? `<div class="body">${content}</div>` : ''}${mark}</main>`
  const bodyClass = `l-${layout} f-${pick(s.fill, o.fills, 'glass')} e-${pick(anim.entrance, o.entrances, 'none')} b-${pick(anim.button, o.buttonAnims, 'none')} t-${textAnim}`
  const css = vars + baseCss + motionCss + bg.css + layoutCss[layout] + proCss
  const title = p.name.trim() || p.username.trim() || 'SiteLink'
  return { title, css, body, bodyClass, speed: num(anim.speed, 0.5, 2, 1), js: runtimeJs }
}

export function buildHtml(state) {
  const x = buildParts(state)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(x.title)}</title>
<style>${x.css}</style>
</head>
<body class="${x.bodyClass}" data-speed="${x.speed}">
${x.body}
<script>${x.js}</script>
</body>
</html>`
}
