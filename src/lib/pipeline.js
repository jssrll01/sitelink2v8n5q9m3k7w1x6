import DOMPurify from 'dompurify'
import { buildParts } from './generator.js'
import { esc } from './safe.js'
import { applyExtras } from './extras.js'
import { guardCss, guardJs, checkHtml, checkCss, csp } from './guard.js'

export const buildToggles = [
  ['htmlMin', 'HTML minification', 'Joins markup and removes HTML comments'],
  ['cssMin', 'CSS minification', 'Compresses the stylesheet'],
  ['jsMin', 'JavaScript minification', 'Compresses the script'],
  ['obfuscate', 'JavaScript obfuscation', 'Makes the script harder to read'],
  ['noComments', 'Remove source code comments', 'Strips HTML, CSS and JS comments'],
  ['noSpace', 'Remove unnecessary whitespace', 'Removes indentation and blank lines']
]

const bytes = s => new Blob([s]).size
const prettyHtml = s => s.replace(/(<(?:div|section|header|main|nav|footer)\b[^>]*>|<\/(?:div|section|header|main|nav|footer|h1|h2|p|a|details)>)/g, '$1\n')
const prettyCss = s => s.replace(/}/g, '}\n')
const tight = s => s.split('\n').map(x => x.trim()).filter(Boolean).join('\n')

async function processJs(code, t) {
  let out = code
  if (!t.noComments) out = '// sitelink page runtime\n' + out
  if (t.jsMin || t.noComments) {
    const { minify } = await import('terser')
    const r = await minify(out, t.jsMin
      ? { compress: true, mangle: true, format: { comments: t.noComments ? false : 'all' } }
      : { compress: false, mangle: false, format: { comments: false, beautify: true } })
    out = r.code
  }
  if (t.obfuscate) {
    const mod = await import('javascript-obfuscator')
    const lib = mod.default || mod
    out = lib.obfuscate(out, { compact: true, target: 'browser', stringArray: true, stringArrayThreshold: 0.75, renameGlobals: false }).getObfuscatedCode()
  }
  if (t.noSpace) out = tight(out)
  return out.replace(/<\/script/gi, '<\\/script')
}

async function processCss(css, t) {
  let out = prettyCss(css)
  if (!t.noComments) out = '/* sitelink styles */\n' + out
  if (t.noComments) out = out.replace(/\/\*[\s\S]*?\*\//g, '')
  if (t.cssMin) {
    const { minify } = await import('csso')
    out = minify(out, { restructure: false, comments: !t.noComments }).css
  }
  if (t.noSpace) out = tight(out)
  return out.replace(/<\/style/gi, '<\\/style')
}

function assemble(x, body, css, js, t, policy = '') {
  const compact = t.htmlMin || t.noSpace
  const lines = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="UTF-8">',
    policy,
    '<meta name="viewport" content="width=device-width, initial-scale=1' + (t.pinch ? ', maximum-scale=1, user-scalable=no' : '') + '">',
    x.head,
    '<title>' + esc(x.title) + '</title>',
    '<style>' + css + '</style>',
    '</head>',
    '<body class="' + x.bodyClass + '" data-speed="' + x.speed + '">',
    t.noComments || t.htmlMin ? '' : '<!-- sitelink profile page -->',
    compact ? body : prettyHtml(body),
    '<script>' + js + '</script>',
    '</body>',
    '</html>'
  ].filter(Boolean)
  return lines.join(compact ? '' : '\n')
}

function validate(html, js) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  if (!doc.querySelector('main.sl')) throw new Error('Page content is missing')
  if (!doc.querySelector('footer.mark')?.textContent.includes('Made with SiteLink')) throw new Error('Watermark is missing')
  for (const el of doc.querySelectorAll('*')) {
    for (const a of el.attributes) {
      if (a.name.startsWith('on') || /^\s*javascript:/i.test(a.value)) throw new Error('Unsafe attribute: ' + a.name)
    }
  }
  new Function(js)
}

async function step(name, fn) {
  try { return await fn() }
  catch (e) { throw new Error(name + ' failed: ' + e.message) }
}

export async function buildExport(state) {
  const t = state.toggles || {}
  const x = applyExtras(buildParts(state), state)
  x.css += guardCss(t)
  x.js += guardJs(t)
  if (t.htmlCheck) await step('HTML validation', () => checkHtml(x.body))
  if (t.cssCheck) await step('CSS validation', () => checkCss(x.css))
  const body = await step('Sanitizing', () => DOMPurify.sanitize(x.body, { ADD_ATTR: ['target', 'autoplay', 'muted', 'loop', 'playsinline'] }))
  const rawHtml = assemble(x, body, prettyCss(x.css), x.js, {})
  const css = await step('CSS processing', () => processCss(x.css, t))
  const js = await step('JavaScript processing', () => processJs(x.js, t))
  const policy = await step('Security policy', () => csp(js, t))
  const html = assemble(x, body, css, js, t, policy)
  if (t.htmlCheck) await step('HTML validation', () => {
    const d = new DOMParser().parseFromString(html, 'text/html')
    const ids = [...d.querySelectorAll('[id]')].map(e => e.id)
    if (d.querySelectorAll('main').length !== 1 || new Set(ids).size !== ids.length) throw new Error('Invalid structure')
  })
  await step('Validation', () => validate(html, js))
  return { html, before: bytes(rawHtml), after: bytes(html) }
}

export function download(html, name) {
  const safe = String(name || '').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '') || 'sitelink'
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  const a = document.createElement('a')
  a.href = url
  a.download = safe + '.html'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
