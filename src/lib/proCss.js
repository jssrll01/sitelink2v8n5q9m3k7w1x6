const colors = { facebook: '#1877f2', instagram: '#c13584', tiktok: '#111111', x: '#000000', youtube: '#d90000', github: '#24292f', linkedin: '#0a66c2', discord: '#5865f2', telegram: '#1c87bd', whatsapp: '#128c7e', messenger: '#0075e0', twitch: '#7c3aed', spotify: '#148a3d', reddit: '#d93a00', pinterest: '#bd081c', snapchat: '#8a7a00', threads: '#101010', email: '#475569', phone: '#0f766e', custom: '#334155' }
export const proCss = Object.entries(colors).map(([k, v]) => `.c-${k}{--c:${v}}`).join('') + `
.sl{gap:24px;padding-top:48px}
h1{font-size:1.75rem;font-weight:700;letter-spacing:-.02em}
.ic{width:1.2em;height:1.2em;flex:none}
.pre .ic{display:inline;vertical-align:-.2em}
.meta span{border:0;background:rgba(127,127,127,.25);padding:4px 12px}
.s-links .btn{min-height:56px;font-weight:600}
.btn small{font-weight:400;font-size:.8rem}
.info{display:flex;align-items:center;gap:14px;text-align:left;padding:12px 16px;border:1px solid rgba(127,127,127,.3)}
.info>div{min-width:0}
summary{cursor:pointer;list-style:none;font-weight:600}summary::-webkit-details-marker{display:none}
.mark{font-weight:500;letter-spacing:.02em}
.socials{gap:10px}
.sl .socials .btn.social{justify-content:center;gap:8px;width:auto;height:auto;min-height:46px;padding:10px 16px;border-radius:12px;font-size:.9rem;font-weight:600;clip-path:none}
.sl .socials.so-brand .btn.social{background:var(--c);color:#fff;border:1px solid rgba(255,255,255,.22)}
.sl .s-socials .socials.so-icons{display:flex}
.sl .socials.so-icons .btn.social{width:50px;height:50px;padding:0;border-radius:50%}
.so-icons .label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.so-icons .ic{width:22px;height:22px}
.sl .s-socials .socials.so-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}
.sl .socials.so-tiles .btn.social{width:100%;height:86px;flex-direction:column;padding:8px;font-size:.75rem}
.so-tiles .ic{width:24px;height:24px}
.sl .s-socials .socials.so-list{display:flex;flex-direction:column}
.sl .socials.so-list .btn.social{width:100%;justify-content:flex-start}
.sl .socials.so-outline .btn.social{background:transparent;border:1.5px solid var(--a);border-radius:99px;color:var(--t)}
`
