import { esc } from './safe.js'
import { safeUrl, httpsUrl } from './url.js'

const vEsc = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([;,])/g, '\\$1')

export function applyExtras(parts, state) {
  const e = state.extra || {}, p = state.profile
  const doc = new DOMParser().parseFromString(parts.body, 'text/html')
  const main = doc.querySelector('main'), mark = main.querySelector('.mark')
  const make = (tag, cls, text) => {
    const el = doc.createElement(tag)
    el.className = cls
    if (tag === 'button') el.type = 'button'
    if (text) el.textContent = text
    return el
  }
  const shown = state.links.filter(x => !x.hidden && x.title?.trim() && safeUrl(x.url))
  doc.querySelectorAll('.s-links > .item').forEach((item, i) => {
    const l = shown[i]
    if (!l) return
    for (const k of ['from', 'until']) {
      const time = Date.parse(l[k])
      if (time) item.setAttribute('data-' + k, time)
    }
    if (l.confirm) item.querySelector('a').setAttribute('data-confirm', '1')
    if (e.copyButtons) {
      const b = make('button', 'mini', 'Copy link')
      b.setAttribute('data-copy', safeUrl(l.url))
      item.appendChild(b)
    }
  })
  const add = el => main.insertBefore(el, mark)
  if (e.vcard && p.name.trim()) {
    const rows = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + vEsc(p.name), 'N:' + vEsc(p.name) + ';;;;']
    if (p.company) rows.push('ORG:' + vEsc(p.company))
    if (p.address) rows.push('ADR:;;' + vEsc(p.address) + ';;;;')
    state.info.filter(x => !x.hidden && x.value).forEach(x => {
      if (x.type === 'email') rows.push('EMAIL:' + vEsc(x.value))
      if (x.type === 'phone') rows.push('TEL:' + vEsc(x.value))
    })
    rows.push('END:VCARD')
    const b = make('button', 'btn', 'Save contact')
    b.setAttribute('data-vcard', encodeURIComponent(rows.join('\r\n')))
    add(b)
  }
  if (e.share) {
    const b = make('button', 'btn', 'Share this page')
    b.setAttribute('data-share', httpsUrl(e.pageUrl))
    add(b)
  }
  if (e.footer?.trim()) add(make('p', 'pre', e.footer))

  let head = ''
  const desc = e.description || p.headline || p.bio
  if (desc) head += `<meta name="description" content="${esc(desc)}"><meta property="og:description" content="${esc(desc)}">`
  head += `<meta property="og:title" content="${esc(e.title || parts.title)}">`
  if (httpsUrl(e.image)) head += `<meta property="og:image" content="${esc(httpsUrl(e.image))}">`
  if (httpsUrl(e.pageUrl)) head += `<meta property="og:url" content="${esc(httpsUrl(e.pageUrl))}">`
  if (e.favicon) head += `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${esc(e.favicon)}</text></svg>`)}">`

  return {
    ...parts, title: e.title || parts.title, head,
    body: doc.body.innerHTML,
    css: parts.css + '.mini{align-self:center;padding:4px 10px;margin-top:4px;border:1px solid;border-radius:8px;background:none;color:inherit}.slg{display:block;margin-top:4px;font-size:.8rem}',
    js: parts.js + extraJs
  }
}

const extraJs = `
;(function () {
  function tick() {
    var now = Date.now();
    document.querySelectorAll('[data-from],[data-until]').forEach(function (el) {
      el.hidden = now < Number(el.dataset.from || 0) || now > Number(el.dataset.until || 9e15);
    });
  }
  tick(); setInterval(tick, 30000);
  function note(el, text) {
    var s = document.createElement('span');
    s.className = 'slg'; s.textContent = text; el.appendChild(s);
    setTimeout(function () { s.remove(); }, 2500);
  }
  function copy(el, text) {
    if (!navigator.clipboard) return note(el, text);
    navigator.clipboard.writeText(text).then(function () { note(el, 'Copied'); }, function () { note(el, text); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-confirm]');
    if (a && !(Date.now() - Number(a.dataset.armed || 0) < 2500)) {
      e.preventDefault(); a.dataset.armed = Date.now(); note(a, 'Tap again to open');
    }
    var c = e.target.closest('[data-copy]');
    if (c) copy(c, c.dataset.copy);
    var s = e.target.closest('[data-share]');
    if (s) {
      var url = s.dataset.share || location.href;
      if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function () {});
      else copy(s, url);
    }
    var v = e.target.closest('[data-vcard]');
    if (v) {
      var link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([decodeURIComponent(v.dataset.vcard)], { type: 'text/vcard' }));
      link.download = 'contact.vcf'; link.click();
    }
  });
})();
`
