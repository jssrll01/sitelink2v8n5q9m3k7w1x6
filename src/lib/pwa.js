import { useSyncExternalStore } from 'react'
let saved = null
const subs = new Set()
const emit = () => subs.forEach(f => f())
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); saved = e; emit() })
window.addEventListener('appinstalled', () => { saved = null; emit() })
const subscribe = f => { subs.add(f); return () => subs.delete(f) }
export const useInstall = () => useSyncExternalStore(subscribe, () => !!saved)
export async function install() {
  if (!saved) return
  const e = saved
  saved = null
  await e.prompt()
  emit()
}
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
