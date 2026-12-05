import { createContext, useContext, useEffect, useState } from 'react'
import { defaults, normalize } from './defaults.js'

const KEY = 'sitelink:v1'
const Ctx = createContext(null)
function load() {
  try { return normalize(JSON.parse(localStorage.getItem(KEY))) }
  catch { return normalize(defaults) }
}

export function StoreProvider({ children }) {
  const [h, setH] = useState(() => ({ past: [], now: load(), future: [], time: 0 }))
  const [status, setStatus] = useState('Saved')
  const state = h.now
  const change = (fn, force) => setH(x => {
    const time = Date.now()
    const past = force || time - x.time > 700 ? [...x.past.slice(-49), x.now] : x.past
    return { past, now: fn(x.now), future: [], time: force ? 0 : time }
  })
  const set = (k, v) => change(s => ({ ...s, [k]: v }))
  const patch = (k, v) => change(s => ({ ...s, [k]: { ...s[k], ...v } }))
  const replace = data => change(() => normalize(data), true)
  const undo = () => setH(x => x.past.length ? { past: x.past.slice(0, -1), now: x.past.at(-1), future: [x.now, ...x.future], time: 0 } : x)
  const redo = () => setH(x => x.future.length ? { past: [...x.past, x.now], now: x.future[0], future: x.future.slice(1), time: 0 } : x)

  useEffect(() => {
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); setStatus('Saved') }
      catch { setStatus('Save failed') }
    }
    setStatus('Saving…')
    const t = setTimeout(save, 400)
    window.addEventListener('pagehide', save)
    return () => { clearTimeout(t); window.removeEventListener('pagehide', save) }
  }, [state])
  useEffect(() => { document.documentElement.dataset.theme = state.theme }, [state.theme])

  return <Ctx.Provider value={{ state, set, patch, replace, undo, redo, canUndo: !!h.past.length, canRedo: !!h.future.length, status }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
