export const guardGroups = {
  Interaction: [
    ['pinch', 'Block pinch zoom', 'Hurts accessibility; some browsers ignore it'],
    ['highlight', 'Block highlight text', 'Hides selection and tap highlight colors'],
    ['fkeys', 'Disable all F functions', 'Blocks F1–F12 where the browser allows'],
    ['noTap', 'Remove button click indicator', 'Keeps the keyboard focus ring']
  ],
  Restrictions: [
    ['context', 'Disable right-click context menu', 'Blocks the context menu'],
    ['select', 'Disable text selection', 'Visitors cannot select text'],
    ['copy', 'Disable copy and cut shortcuts', 'Blocks copy and cut'],
    ['devkeys', 'Disable common developer-tool shortcuts', 'Blocks usual key combinations'],
    ['devtools', 'Developer tools detection', 'Desktop guess based on window size; exported file only'],
    ['source', 'Prevent casual source inspection', 'Blocks view-source keys and long-press menus']
  ],
  'Integrity and security': [
    ['htmlCheck', 'HTML structure validation', 'Checks markup before export'],
    ['cssCheck', 'CSS integrity validation', 'Checks braces and watches styles'],
    ['scripts', 'Detect unexpected script modifications', 'Watches script contents'],
    ['dom', 'Detect unauthorized DOM modifications', 'Watches elements and links'],
    ['inject', 'Prevent HTML injection', 'Adds a strict Content-Security-Policy'],
    ['xss', 'Prevent DOM-based XSS', 'Adds Trusted Types and URL checks']
  ],
  'More protection': [
    ['drag', 'Disable dragging', 'Blocks dragging of page items'],
    ['imgSave', 'Disable image downloading through context menus', 'Blocks image menus'],
    ['print', 'Disable printing', 'Printed page is blank'],
    ['save', 'Disable page-saving shortcuts', 'Blocks Ctrl or Cmd + S'],
    ['debug', 'Detect debugger pauses', 'Guesses from long timer gaps'],
    ['consoleWatch', 'Detect console manipulation', 'Notices replaced console methods'],
    ['handlers', 'Detect unexpected event-handler changes', 'Notices handlers added later']
  ]
}

const key = test => `document.addEventListener('keydown',function(e){var k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey;if(${test})e.preventDefault()},true);`
const stop = (ev, cond = 'true') => `document.addEventListener('${ev}',function(e){if(${cond})e.preventDefault()},{capture:true,passive:false});`

const code = {
  pinch: stop('gesturestart') + stop('touchmove', 'e.touches.length>1') + stop('wheel', 'e.ctrlKey'),
  fkeys: key(String.raw`/^f([1-9]|1[0-2])$/.test(k)`),
  context: stop('contextmenu'),
  select: stop('selectstart'),
  copy: stop('copy') + stop('cut') + key(`m&&(k==='c'||k==='x')`),
  devkeys: key(`k==='f12'||(m&&(e.shiftKey||e.altKey)&&['i','j','c','k'].indexOf(k)>-1)`),
  source: key(`m&&k==='u'`) + stop('contextmenu'),
  drag: stop('dragstart'),
  imgSave: stop('contextmenu', `e.target.tagName==='IMG'`),
  print: key(`m&&k==='p'`),
  save: key(`m&&k==='s'`),
  devtools: `(function(){if(window.top!==window||!matchMedia('(pointer:fine)').matches)return;var w=outerWidth-innerWidth,h=outerHeight-innerHeight,r=devicePixelRatio;setInterval(function(){if(devicePixelRatio===r&&(outerWidth-innerWidth-w>160||outerHeight-innerHeight-h>160))warn('Developer tools may be open')},1500)})();`,
  cssCheck: `(function(){function s(){return Array.from(document.querySelectorAll('style'),function(x){return x.textContent}).join('')}var a=s();setInterval(function(){var m=document.querySelector('.mark');if(s()!==a||!m||getComputedStyle(m).display==='none')warn('Page styles changed')},2000)})();`,
  scripts: `(function(){function s(){return Array.from(document.scripts,function(x){return x.src+x.textContent}).join('')}var a=s();setInterval(function(){if(s()!==a)warn('Page scripts changed')},2000)})();`,
  dom: `(function(){function fine(n){if(n.nodeType!==1)return false;return n.matches('.ripple,.slg,.embed,[data-embed],img[data-opt]')}new MutationObserver(function(list){list.forEach(function(r){var t=r.target;if(t.closest&&t.closest('.name,.slg'))return;if(r.type==='attributes'){warn('A link or source changed');return}var n=Array.from(r.addedNodes).concat(Array.from(r.removedNodes));if(n.some(function(x){return !fine(x)}))warn('Page content changed')})}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href','src','srcdoc']})})();`,
  xss: String.raw`document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(a&&!/^(https?|mailto|tel|blob):/i.test(a.href)){e.preventDefault();warn('Unsafe link blocked')}var b=e.target.closest('[data-embed]');if(b&&!/^https:\/\/(www\.youtube-nocookie\.com|open\.spotify\.com)\//.test(b.dataset.embed)){e.stopImmediatePropagation();b.remove()}},true);`,
  debug: `(function(){var last=Date.now();document.addEventListener('visibilitychange',function(){last=Date.now()});setInterval(function(){var n=Date.now();if(!document.hidden&&n-last>4000)warn('The page was paused');last=n},1000)})();`,
  consoleWatch: `(function(){var names=['log','warn','error','info','table','clear'],a=names.map(function(n){return console[n]});setInterval(function(){if(names.some(function(n,i){return console[n]!==a[i]}))warn('Console methods changed')},2000)})();`,
  handlers: `setTimeout(function(){var props=['onclick','onkeydown','onpointerdown','oncontextmenu'];function s(){var all=[window,document].concat(Array.from(document.querySelectorAll('*')));return all.reduce(function(n,el){return n+props.filter(function(p){return el[p]}).length},0)}var a=s(),add=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(){warn('An event handler was added');return add.apply(this,arguments)};setInterval(function(){if(s()>a)warn('Event handlers changed')},2000)},500);`
}

export function guardCss(t) {
  let c = ''
  if (t.pinch) c += 'html,body{touch-action:pan-x pan-y}'
  if (t.highlight) c += '::selection{background:transparent}*{-webkit-tap-highlight-color:transparent}'
  if (t.noTap) c += '*{-webkit-tap-highlight-color:transparent}.btn:focus:not(:focus-visible),summary:focus:not(:focus-visible){outline:none}.ripple{display:none}'
  if (t.select) c += '*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
  if (t.source) c += '*{-webkit-touch-callout:none}'
  if (t.imgSave) c += 'img{-webkit-touch-callout:none}'
  if (t.drag) c += '*{-webkit-user-drag:none}'
  if (t.print) c += '@media print{body{display:none!important}}'
  return c
}

export function guardJs(t) {
  const body = Object.keys(code).filter(k => t[k]).map(k => code[k]).join('\n')
  if (!body) return ''
  const blur = t.blur ? `document.querySelector('main').style.filter='blur(8px)';` : ''
  const unblur = t.blur ? `document.querySelector('main').style.filter='';` : ''
  return `\n;(function(){var shown={};function warn(msg){if(shown[msg])return;shown[msg]=1;${blur}var b=document.createElement('button');b.type='button';b.className='slg';b.setAttribute('role','alert');b.textContent=msg+' (tap to dismiss)';b.style.cssText='position:fixed;z-index:99;left:12px;right:12px;top:12px;padding:12px;border:0;border-radius:12px;background:#b3261e;color:#fff';b.onclick=function(){b.remove();${unblur}};document.body.appendChild(b)}\n${body}\n})();`
}

export function checkHtml(body) {
  const stack = [], empty = ['img', 'hr', 'br', 'input', 'meta', 'source']
  for (const m of body.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi)) {
    const name = m[2].toLowerCase()
    if (empty.includes(name)) continue
    if (!m[1]) stack.push(name)
    else if (stack.pop() !== name) throw new Error('Unbalanced tag ' + name)
  }
  if (stack.length) throw new Error('Unclosed tag ' + stack.pop())
}

export function checkCss(css) {
  let depth = 0
  for (const ch of css.replace(/\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'/g, '')) {
    if (ch === '{') depth++
    if (ch === '}' && --depth < 0) break
  }
  if (depth !== 0) throw new Error('Unbalanced CSS braces')
}

export async function csp(js, t) {
  if (!t.inject && !t.xss) return ''
  if (!crypto.subtle) throw new Error('Open sitelink through localhost to create the security hash')
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(js))
  const b64 = btoa(String.fromCharCode(...new Uint8Array(hash)))
  let p = `default-src 'none'; script-src 'sha256-${b64}'; style-src 'unsafe-inline'; img-src https: data:; media-src https:; frame-src https://www.youtube-nocookie.com https://open.spotify.com; base-uri 'none'; form-action 'none'; object-src 'none'`
  if (t.xss) p += "; require-trusted-types-for 'script'"
  return `<meta http-equiv="Content-Security-Policy" content="${p}">`
}
