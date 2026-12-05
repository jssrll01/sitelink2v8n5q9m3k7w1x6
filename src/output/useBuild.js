import { useEffect, useState } from 'react'
import { buildExport } from '../lib/pipeline.js'

export function useBuild(state) {
  const [result, setResult] = useState({ html: '', before: 0, after: 0, error: '', busy: true })
  useEffect(() => {
    let live = true
    setResult(r => ({ ...r, busy: true }))
    const t = setTimeout(async () => {
      try {
        const out = await buildExport(state)
        if (live) setResult({ ...out, error: '', busy: false })
      } catch (e) {
        if (live) setResult(r => ({ ...r, error: e.message, busy: false }))
      }
    }, 300)
    return () => { live = false; clearTimeout(t) }
  }, [state])
  return result
}
