export const baseCss = `
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;color:var(--t);font-family:var(--fb);line-height:1.5;overflow-x:hidden}
a{color:inherit;text-decoration:none}
.bg,.bg-over{position:fixed;inset:0;overflow:hidden;pointer-events:none}
.bg{z-index:-2}.bg-over{z-index:-1}
.bg>*{position:absolute}
.media{inset:-30px;width:calc(100% + 60px);height:calc(100% + 60px);object-fit:cover}
.sl{width:min(100% - 32px,560px);margin:0 auto;padding:40px 0 24px;display:flex;flex-direction:column;gap:20px;text-align:var(--al)}
.head,.body,.sec{display:flex;flex-direction:column;gap:var(--gap)}
.head,.body,.sec,.item{min-width:0;overflow-wrap:anywhere}
h1,h2{font-family:var(--fh);line-height:1.2}h1{font-size:2rem}h2{font-size:1.15rem}
.photo{display:none;object-fit:cover;border:solid var(--a);margin:var(--pm)}
.photo.ok{display:block}
.photo.glow{box-shadow:0 0 36px var(--a)}
.photo.ring{animation:ring 1.8s ease-in-out infinite}
.meta,.tags,.socials{display:flex;flex-wrap:wrap;gap:8px;justify-content:var(--jc)}
.meta span,.tags span{padding:3px 10px;border:1px solid currentColor;border-radius:99px;font-size:.8rem}
.pre{white-space:pre-line}
.btn{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;min-height:48px;padding:10px 16px;border:2px solid transparent;border-radius:var(--r);transition:transform .2s,box-shadow .2s;box-shadow:0 var(--sh) calc(var(--sh)*2) rgba(0,0,0,.25)}
.f-fill .btn{background:var(--a);color:var(--on)}
.f-outline .btn{border-color:var(--a)}
.f-glass .btn{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.22);backdrop-filter:blur(10px)}
.f-neon .btn{border-color:var(--a);box-shadow:0 0 12px var(--a),inset 0 0 10px var(--a)}
.f-3d .btn{background:var(--a);color:var(--on);box-shadow:0 6px 0 rgba(0,0,0,.4)}
.btn-text{flex:1;min-width:0}.btn small{display:block;opacity:.8}
.thumb{width:42px;height:42px;border-radius:8px;object-fit:cover;display:none}.thumb.ok{display:block}
.shot{display:none;width:100%;border-radius:var(--r)}.shot.ok{display:block}
.info{padding:8px 14px;border-radius:var(--r);background:rgba(0,0,0,.2)}.info small{display:block;opacity:.7}
details{padding:12px;border:1px solid currentColor;border-radius:var(--r)}
.embed{width:100%;height:220px;border:0;border-radius:var(--r)}
button.btn{width:100%;font:inherit;color:inherit;cursor:pointer}
hr{border:0;border-top:1px solid currentColor;opacity:.35}
.mark{align-self:center;margin-top:16px;padding:6px 14px;border-radius:99px;background:rgba(0,0,0,.72);color:#fff;font:600 12px system-ui,sans-serif;text-align:center}
`

export const layoutCss = {
  classic: `.socials .btn{border-radius:99px}`,
  glass: `.sl{margin-top:24px;margin-bottom:24px;padding:28px 20px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25);border-radius:32px;backdrop-filter:blur(18px)}`,
  bento: `.sl{width:min(100% - 24px,760px)}.head,.sec{padding:18px;border-radius:24px;background:rgba(0,0,0,.28)}.body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.s-links{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.s-blocks{grid-column:1/-1}.body>.sec:only-child{grid-column:1/-1}`,
  magazine: `.sl{width:min(100% - 32px,900px);text-align:left}.head{display:flex;flex-direction:row;flex-wrap:wrap;align-items:flex-end;border-bottom:6px solid var(--a);padding-bottom:20px}.head>.intro{flex:1 1 240px}h1{font-size:clamp(2.6rem,11vw,5.5rem);text-transform:uppercase;line-height:.95}.s-links{counter-reset:n}.s-links .btn{border-width:0 0 1px;border-color:currentColor;border-radius:0;background:none;box-shadow:none;color:var(--t)}.s-links .btn::after{counter-increment:n;content:counter(n,decimal-leading-zero);font-size:1.6rem;opacity:.6}`,
  cyber: `.sl{text-align:left}.sl .btn{border:2px solid var(--a);border-radius:0;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}.head{border-left:4px solid var(--a);padding-left:16px}h1{text-transform:uppercase;letter-spacing:3px;text-shadow:0 0 16px var(--a)}.s-socials .socials{display:grid;grid-template-columns:1fr 1fr}`,
  mono: `body{font-family:ui-monospace,monospace}.sl{text-align:left;width:min(100% - 48px,520px)}.head{--pm:0}.sl .btn{padding:10px 0;border-width:0 0 1px;border-color:currentColor;border-radius:0;background:none;box-shadow:none;backdrop-filter:none;color:var(--t)}.socials{justify-content:flex-start;gap:18px}.info{padding:0;background:none}`,
  terminal: `body{font-family:ui-monospace,monospace}.sl{text-align:left;width:min(100% - 20px,680px);margin-top:20px;padding:0 16px 20px;background:rgba(4,12,8,.92);border:1px solid var(--a);border-radius:12px}.sl::before{content:"● ● ●  ~/sitelink";white-space:pre;display:block;margin:0 -16px;padding:8px 16px;border-bottom:1px solid var(--a)}h1,h2{font-family:inherit}h1::before{content:"$ whoami  ";font-size:.8rem;white-space:pre;color:var(--a)}.s-links .btn::before{content:">";color:var(--a)}.sl .btn{border-radius:4px}`,
  bubbles: `.s-links{flex-direction:row;flex-wrap:wrap;justify-content:center}.s-links h2{width:100%}.s-links .item{animation-name:none}.s-links .btn{width:140px;height:140px;border-radius:50%;flex-direction:column;justify-content:center;text-align:center;padding:14px}.s-links .btn-text{flex:0}.s-links .btn small{display:none}.s-links .item{translate:0 0;animation:float 4s ease-in-out infinite alternate}.s-links .item:nth-child(even){animation-delay:-2s}.socials .btn{width:76px;height:76px;border-radius:50%;justify-content:center;font-size:.75rem;padding:4px}`,
  sidebar: `.sl{width:min(100% - 32px,960px)}@media(min-width:640px){.sl{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);align-items:start}.head{position:sticky;top:24px;padding:24px;border-radius:24px;background:rgba(0,0,0,.3)}.mark{grid-column:1/-1;justify-self:center}.sl>.body:empty{display:none}}`,
  story: `html{scroll-snap-type:y proximity}.sl{width:min(100% - 24px,440px);padding-top:12px}.head,.sec{scroll-snap-align:start;justify-content:center;min-height:78vh;padding:28px 20px;border-radius:32px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(0,0,0,.35));border:1px solid rgba(255,255,255,.18)}`
}

export const motionCss = `
.item{animation:var(--en) calc(.6s/var(--sp)) cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i)*70ms/var(--sp))}
.e-none{--en:none}.e-fade{--en:fade}.e-slide{--en:slide}.e-scale{--en:zoom}.e-blur{--en:blur}.e-flip{--en:flip}
@keyframes fade{from{opacity:0}}
@keyframes slide{from{opacity:0;transform:translateY(24px)}}
@keyframes zoom{from{opacity:0;transform:scale(.85)}}
@keyframes blur{from{opacity:0;filter:blur(12px)}}
@keyframes flip{from{opacity:0;transform:perspective(600px) rotateX(-70deg)}}
@keyframes ring{50%{outline:6px solid var(--a);outline-offset:6px}}
@keyframes float{to{translate:0 -10px}}
@keyframes pulse{50%{scale:1.03}}
@keyframes sweep{0%,60%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
@keyframes trace{0%,100%{clip-path:inset(0 0 92% 0)}25%{clip-path:inset(0 0 0 94%)}50%{clip-path:inset(92% 0 0 0)}75%{clip-path:inset(0 94% 0 0)}}
@keyframes glow{50%{filter:drop-shadow(0 0 10px var(--a))}}
.b-lift .btn:hover{transform:translateY(-4px)}
.btn:active{transform:scale(.96)}
.b-press .btn:active{transform:scale(.9)}
.b-pulse .btn,.hl-pulse{animation:pulse 2s ease-in-out infinite}
.sl .hl-glow{animation:glow 2s infinite}
.b-shine .btn::after,.sl .hl-shine::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.45),transparent 65%);animation:sweep 3s infinite;pointer-events:none}
.b-trace .btn::before,.sl .hl-trace::before{content:"";position:absolute;inset:0;border:3px solid #fff;border-radius:inherit;animation:trace 3s linear infinite;pointer-events:none}
.ripple{position:absolute;width:20px;height:20px;margin:-10px;border-radius:50%;background:currentColor;pointer-events:none;animation:ripple .6s forwards}
@keyframes ripple{from{opacity:.4}to{opacity:0;transform:scale(14)}}
.word,.char{display:inline-block}
.t-words .word{animation:slide calc(.6s/var(--sp)) backwards;animation-delay:calc(var(--n)*120ms/var(--sp))}
.t-wave .char{animation:wave calc(1.6s/var(--sp)) ease-in-out infinite;animation-delay:calc(var(--n)*70ms)}
@keyframes wave{30%{transform:translateY(-7px)}60%{transform:none}}
.t-shimmer h1 .name{background:linear-gradient(90deg,var(--t),var(--a),var(--t));background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shimmer calc(3s/var(--sp)) linear infinite}
@keyframes shimmer{to{background-position:-200% 0}}
.t-glitch h1 .name{display:inline-block;animation:glitch calc(2.5s/var(--sp)) steps(2) infinite}
@keyframes glitch{0%,86%,100%{text-shadow:none;transform:none}90%{text-shadow:3px 0 #f0f,-3px 0 #0ff;transform:translateX(2px)}95%{text-shadow:-3px 0 #f0f,3px 0 #0ff;transform:translateX(-2px)}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`
