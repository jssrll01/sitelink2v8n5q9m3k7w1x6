export function safeUrl(value) {
  const v = String(value || '').trim()
  if (!v) return ''
  try {
    const u = new URL(v)
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(u.protocol) ? u.href : ''
  } catch { return '' }
}

export function httpsUrl(value) {
  const u = safeUrl(value)
  return u.startsWith('https:') ? u : ''
}
