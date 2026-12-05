import { useState } from 'react'
import { useStore } from '../store/store.jsx'
import { Button, Field, Switch } from '../components/ui.jsx'
import Modal from './Modal.jsx'
import { FaShuffle, FaXmark } from 'react-icons/fa6'
import { palettes, templates, paint, parseProject, contrast } from './data.js'
import { defaults } from '../store/defaults.js'
import { httpsUrl, safeUrl } from '../lib/url.js'
import { download } from '../lib/pipeline.js'

const KEY = 'sitelink:profiles'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

export default function Tools() {
  const { state, set, patch, replace } = useStore()
  const e = state.extra || {}
  const [saved, setSaved] = useState(read)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [qr, setQr] = useState('')
  const [reset, setReset] = useState(false)

  const store = list => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); setSaved(list) }
    catch { setNote('Storage is full') }
  }
  const extra = (k, label, props) => <Field label={label} value={e[k] || ''} onChange={v => patch('extra', { [k]: v })} {...props} />
  const flag = (k, label) => <Switch label={label} checked={!!e[k]} onChange={v => patch('extra', { [k]: v })} />
  const backup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'sitelink-project.json'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  const restore = async ev => {
    const file = ev.target.files[0]
    ev.target.value = ''
    if (!file) return
    try { replace(parseProject(await file.text())); setNote('Project imported') }
    catch (err) { setNote('Import failed: ' + err.message) }
  }
  const makeQr = async () => {
    try { const q = await import('qrcode'); setQr(await (q.default || q).toDataURL(httpsUrl(e.pageUrl), { width: 512, margin: 2 })) }
    catch (err) { setNote('QR failed: ' + err.message) }
  }
  const worst = Math.min(...state.background.stops.map(s => contrast(state.style.text, s.color)))
  const issues = [
    worst < 4.5 && `Text contrast may be low (${worst.toFixed(1)}:1; aim for 4.5)`,
    state.links.some(l => !l.hidden && (!l.title?.trim() || !safeUrl(l.url))) && 'Some links lack a title or valid URL and will not show',
    state.toggles.pinch && 'Pinch zoom is blocked'
  ].filter(Boolean)

  return (
    <div className="card">
      {note && <p className="toast" role="status" onClick={() => setNote('')}>{note} <FaXmark /></p>}
      <h2>Templates</h2>
      <div className="actions">
        {templates.map(([n, layout, type, fill, font]) => <Button key={n} onClick={() => replace({ ...state, layout, background: { ...state.background, type }, style: { ...state.style, fill, font } })}>{n}</Button>)}
      </div>
      <h2>Palettes</h2>
      <div className="actions">
        {palettes.map(p => <Button key={p[0]} style={{ background: p[1][1], color: '#fff' }} onClick={() => replace(paint(state, p))}>{p[0]}</Button>)}
        <Button onClick={() => {
          const any = list => list[Math.floor(Math.random() * list.length)]
          const t = any(templates)
          replace(paint({ ...state, layout: t[1], background: { ...state.background, type: t[2] } }, any(palettes)))
        }}><FaShuffle /> Random</Button>
      </div>
      <h2>Page extras</h2>
      {extra('title', 'SEO title')}{extra('description', 'SEO description')}{extra('image', 'Social preview image (https)')}
      {extra('favicon', 'Favicon emoji', { maxLength: 8 })}{extra('footer', 'Footer text above watermark')}{extra('pageUrl', 'Your published page URL (https)')}
      {flag('vcard', 'Save contact button')}{flag('share', 'Share button')}{flag('copyButtons', 'Copy-link buttons')}
      <Button disabled={!httpsUrl(e.pageUrl)} onClick={makeQr}>Make QR code</Button>
      {qr && <div className="center"><img className="qr" src={qr} alt="QR code" /><a href={qr} download="sitelink-qr.png">Download QR</a></div>}
      <h2>Link options</h2>
      {!state.links.length && <p className="muted">Add links first.</p>}
      {state.links.map(l => {
        const edit = part => set('links', state.links.map(x => x.id === l.id ? { ...x, ...part } : x))
        return (
          <details key={l.id} className="opt"><summary>{l.title || 'Untitled link'}</summary>
            <Field label="Show from" type="datetime-local" value={l.from} onChange={from => edit({ from })} />
            <Field label="Show until" type="datetime-local" value={l.until} onChange={until => edit({ until })} />
            <Switch label="Ask before opening (sensitive)" checked={!!l.confirm} onChange={confirm => edit({ confirm })} />
          </details>
        )
      })}
      <p className="muted">Scheduled links are hidden on screen but still present in the source.</p>
      <h2>Accessibility check</h2>
      {issues.length ? issues.map(i => <p key={i} className="error">{i}</p>) : <p className="muted">No issues found by these basic checks.</p>}
      <h2>Saved profiles</h2>
      <Field label="Name for this copy" value={name} onChange={setName} />
      <Button disabled={!name.trim()} onClick={() => { store([...saved.filter(x => x.name !== name.trim()), { name: name.trim(), data: state }]); setName('') }}>Save copy</Button>
      {saved.map(x => (
        <div key={x.name} className="actions"><b>{x.name}</b>
          <Button onClick={() => replace(x.data)}>Load</Button>
          <Button className="danger" onClick={() => store(saved.filter(y => y !== x))}>Delete</Button>
        </div>
      ))}
      <h2>Project file</h2>
      <div className="actions"><Button onClick={backup}>Export JSON</Button></div>
      <Field label="Import JSON" type="file" accept=".json,application/json" value={undefined} onChange={() => {}} onInput={restore} />
      <Button className="danger wide" onClick={() => setReset(true)}>Reset project</Button>
      {reset && <Modal title="Reset this project?" text="You can still use Undo until you reload." ok="Reset" onClose={() => setReset(false)} onOk={() => { replace(defaults); setReset(false) }} />}
    </div>
  )
}
