export const proLook = s => ({
  ...s, layout: 'classic',
  background: { ...s.background, type: 'linear', angle: 160, blur: 0, opacity: 10, stops: [{ color: '#0f172a', pos: 0 }, { color: '#1e293b', pos: 100 }] },
  style: { ...s.style, social: 'brand', font: 'modern', text: '#f8fafc', accent: '#4f6ef7', shape: 'rounded', fill: 'glass', radius: 14, shadow: 8, spacing: 12, align: 'center' },
  anim: { ...s.anim, entrance: 'fade', text: 'none', button: 'lift' }
})
