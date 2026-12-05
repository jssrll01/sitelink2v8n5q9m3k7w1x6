import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FaPen, FaPalette, FaShieldHalved, FaToolbox, FaEye, FaCode, FaRotateLeft, FaRotateRight, FaSun, FaMoon, FaTrashCan, FaDownload } from 'react-icons/fa6'
import Editor from './editor/Editor.jsx'
import Design from './design/Design.jsx'
import Output from './output/Output.jsx'
import Safety from './safety/Safety.jsx'
import Tools from './tools/Tools.jsx'
import Modal from './tools/Modal.jsx'
import { useStore } from './store/store.jsx'
import { defaults } from './store/defaults.js'
import { Button } from './components/ui.jsx'
import { useInstall, install } from './lib/pwa.js'
import './lib/lockdown.js'

function useWide() {
  const query = '(min-width: 960px)'
  const [wide, setWide] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query), f = () => setWide(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return wide
}

const PreviewPage = () => <Output fixed="preview" />
const CodePage = () => <Output fixed="code" />
const pages = {
  edit: [FaPen, 'Edit', Editor], design: [FaPalette, 'Design', Design], safety: [FaShieldHalved, 'Settings', Safety],
  tools: [FaToolbox, 'Tools', Tools], preview: [FaEye, 'Preview', PreviewPage], code: [FaCode, 'Code', CodePage]
}
const isOutput = k => k === 'preview' || k === 'code'
const tips = ['Fill in your details on the Edit tab.', 'Pick a layout and background on Design.', 'Check Preview, then export your HTML.']

export default function App() {
  const { state, set, replace, undo, redo, canUndo, canRedo, status } = useStore()
  const [page, setPage] = useState('edit')
  const [reset, setReset] = useState(false)
  const [tip, setTip] = useState(() => { try { return localStorage.getItem('sitelink:tour') ? -1 : 0 } catch { return -1 } })
  const canInstall = useInstall()
  const wide = useWide()
  const current = wide && isOutput(page) ? 'edit' : page
  const Page = pages[current][2]
  const endTour = () => { try { localStorage.setItem('sitelink:tour', '1') } catch {} setTip(-1) }

  useEffect(() => {
    const onKey = e => {
      const n = /^Digit[1-6]$/.test(e.code) ? Number(e.code.slice(5)) - 1 : -1
      if (e.altKey && n >= 0) { e.preventDefault(); setPage(Object.keys(pages)[n]) }
      if (e.target.closest?.('input,textarea')) return
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); k === 'y' || e.shiftKey ? redo() : undo() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className={'app' + (wide ? ' wide-app' : '')}>
      <header>
        <img className="logo" src="/icon-192.png" alt="" />
        <div className="brand"><h1>SiteLink</h1><small aria-live="polite">{status}</small></div>
        <Button aria-label="Undo" disabled={!canUndo} onClick={undo}><FaRotateLeft /></Button>
        <Button aria-label="Redo" disabled={!canRedo} onClick={redo}><FaRotateRight /></Button>
        <Button aria-label="Toggle theme" onClick={() => set('theme', state.theme === 'dark' ? 'light' : 'dark')}>{state.theme === 'dark' ? <FaSun /> : <FaMoon />}</Button>
        <Button className="danger" aria-label="Reset project" onClick={() => setReset(true)}><FaTrashCan /></Button>
      </header>
      {canInstall && <Button className="primary wide install" onClick={install}><FaDownload /> Install SiteLink</Button>}
      <div className="columns">
        <AnimatePresence mode="wait">
          <motion.div key={current} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <Page />
          </motion.div>
        </AnimatePresence>
        {wide && <aside><Output /></aside>}
      </div>
      <nav className="bar">
        {Object.entries(pages).filter(([k]) => !(wide && isOutput(k))).map(([k, [Icon, name]]) => (
          <button key={k} type="button" aria-current={k === current ? 'page' : undefined} onClick={() => setPage(k)}><Icon />{name}</button>
        ))}
      </nav>
      {reset && <Modal title="Reset everything?" text="This clears the current project. Undo works until you reload." ok="Reset" onClose={() => setReset(false)} onOk={() => { replace(defaults); setReset(false) }} />}
      {tip >= 0 && <Modal key={tip} title={`Welcome (${tip + 1}/3)`} text={tips[tip]} ok={tip < 2 ? 'Next' : 'Start'} onClose={endTour} onOk={() => tip < 2 ? setTip(tip + 1) : endTour()} />}
    </main>
  )
}
