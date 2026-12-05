import { useState } from 'react'
import { useStore } from '../store/store.jsx'
import { Button, Switch } from '../components/ui.jsx'
import { buildToggles } from '../lib/pipeline.js'
import { guardGroups } from '../lib/guard.js'

const groups = { 'Build output': buildToggles, ...guardGroups }
const all = Object.values(groups).flat()

export default function Safety() {
  const { state, set, patch } = useStore()
  const [q, setQ] = useState('')
  const t = state.toggles
  const count = all.filter(([k]) => t[k]).length
  return (
    <div className="card">
      <h2>Settings: {count} of {all.length} on</h2>
      <p className="muted">These only deter casual users. Anyone determined can still read or change the page.</p>
      <input className="search wide" aria-label="Search settings" placeholder="Search settings" value={q} onChange={e => setQ(e.target.value)} />
      <div className="actions">
        <Button onClick={() => set('toggles', { ...t, ...Object.fromEntries(all.map(([k]) => [k, true])) })}>Enable all</Button>
        <Button onClick={() => set('toggles', {})}>Reset</Button>
      </div>
      <Switch label="Blur the page on warnings" checked={!!t.blur} onChange={v => patch('toggles', { blur: v })} />
      {Object.entries(groups).map(([name, list]) => {
        const found = list.filter(x => (x[1] + x[2]).toLowerCase().includes(q.toLowerCase()))
        return !!found.length && (
          <div key={name}>
            <h2>{name}</h2>
            {found.map(([k, label, help]) => (
              <div key={k}>
                <Switch label={label} checked={!!t[k]} onChange={v => patch('toggles', { [k]: v })} />
                <small className="muted">{help}</small>
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
