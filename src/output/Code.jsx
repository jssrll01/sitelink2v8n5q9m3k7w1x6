import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../store/store.jsx'
import { Button, Switch } from '../components/ui.jsx'
import { buildToggles } from '../lib/pipeline.js'

const token = /(<!--.*?-->|\/\*.*?\*\/|<\/?[a-zA-Z!][\w-]*|\/?>|"[^"]*"|'[^']*')/g
const kind = t => t.startsWith('<!--') || t.startsWith('/*') ? 'com' : /^["']/.test(t) ? 'str' : 'tag'

function paint(line) {
  if (line.length > 4000) return line
  return line.split(token).map((part, i) => i % 2 ? <span key={i} className={kind(part)}>{part}</span> : part)
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true }
  catch {
    const area = document.createElement('textarea')
    area.value = text
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

const kb = n => (n / 1024).toFixed(1) + ' KB'

export default function Code({ result }) {
  const { state, patch } = useStore()
  const [wrap, setWrap] = useState(true)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)
  const [note, setNote] = useState('')
  const box = useRef(null)
  const lines = useMemo(() => result.html.split('\n'), [result.html])
  const painted = useMemo(() => lines.map(paint), [lines])
  const hits = useMemo(() => {
    const q = query.toLowerCase()
    return q ? lines.flatMap((l, i) => l.toLowerCase().includes(q) ? [i] : []) : []
  }, [lines, query])
  const current = hits.length ? hits[at % hits.length] : -1

  useEffect(() => {
    box.current?.querySelector('.current')?.scrollIntoView({ block: 'nearest' })
  }, [current, at])

  const copy = async () => {
    setNote(await copyText(result.html) ? 'Copied' : 'Copy failed')
    setTimeout(() => setNote(''), 1500)
  }

  return (
    <section className="card">
      <h2>Build options</h2>
      {buildToggles.map(([key, label, help]) => (
        <div key={key}>
          <Switch label={label} checked={!!state.toggles[key]} onChange={v => patch('toggles', { [key]: v })} />
          <small className="muted">{help}</small>
        </div>
      ))}
      <h2>HTML code</h2>
      <p className="muted" aria-live="polite">
        {result.busy ? 'Building…' : `Unprocessed ${kb(result.before)} → output ${kb(result.after)} in ${lines.length} lines`}
      </p>
      {result.error && <p className="error" role="alert">{result.error}</p>}
      <div className="actions">
        <input className="search" aria-label="Search code" placeholder="Search code" value={query} onChange={e => { setQuery(e.target.value); setAt(0) }} />
        <Button disabled={!hits.length} onClick={() => setAt(at + 1)}>{query ? `${hits.length} lines ↓` : 'Next'}</Button>
        <Button onClick={() => setWrap(!wrap)}>{wrap ? 'No wrap' : 'Wrap'}</Button>
        <Button disabled={result.busy || !!result.error} onClick={copy}>{note || 'Copy'}</Button>
      </div>
      <div className={'code' + (wrap ? ' wrap' : '')} ref={box}>
        {painted.map((content, i) => (
          <div key={i} className={'line' + (i === current ? ' current' : hits.includes(i) ? ' hit' : '')}>
            <b>{i + 1}</b><code>{content}</code>
          </div>
        ))}
      </div>
    </section>
  )
}
