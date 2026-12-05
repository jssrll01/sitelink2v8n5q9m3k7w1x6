import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Editor from './editor/Editor.jsx'
import Design from './design/Design.jsx'
import Output from './output/Output.jsx'
import Safety from './safety/Safety.jsx'
import Tools from './tools/Tools.jsx'
import Modal from './tools/Modal.jsx'
import { useStore } from './store/store.jsx'
import { Button } from './components/ui.jsx'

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
  edit: ['✏️', 'Edit', Editor], design: ['🎨', 'Design', Design],
  safety: ['🛡️', 'Settings', Safety], tools: ['🧰', 'Tools', Tools],
  preview: ['👁️', 'Preview', PreviewPage], code: ['💻', 'Code', CodePage]
}
const isOutput = k => k === 'preview' || k === 'code'

export default function App() {
  const { state, set, status, undo, redo, canUndo, canRedo } = useStore()
  const tips = ['Fill in your details on the Edit tab.', 'Pick a layout and background on Design.', 'Check Preview, then tap Export HTML. Alt+1 to Alt+6 switch tabs.']
  const [tip, setTip] = useState(() => { try { return localStorage.getItem('sitelink:tour') ? -1 : 0 } catch { return -1 } })
  const endTour = () => { try { localStorage.setItem('sitelink:tour', '1') } catch {} setTip(-1) }
  const [page, setPage] = useState('edit')
  const wide = useWide()
  const current = wide && isOutput(page) ? 'edit' : page
  const Page = pages[current][2]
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
        <motion.h1 initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>sitelink</motion.h1>
        <small aria-live="polite">{status}</small>
        <Button aria-label="Undo" disabled={!canUndo} onClick={undo}>↶</Button>
        <Button aria-label="Redo" disabled={!canRedo} onClick={redo}>↷</Button>
        <Button aria-label="Toggle theme" onClick={() => set('theme', state.theme === 'dark' ? 'light' : 'dark')}>
          {state.theme === 'dark' ? '☀️' : '🌙'}
        </Button>
      </header>
      <div className="columns">
        <AnimatePresence mode="wait">
          <motion.div key={current} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1, transitionEnd: { transform: 'none' } }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            <Page />
          </motion.div>
        </AnimatePresence>
        {wide && <aside><Output /></aside>}
      </div>
      <nav className="bar">
        {Object.entries(pages).filter(([k]) => !(wide && isOutput(k))).map(([k, [icon, name]]) => (
          <button key={k} type="button" aria-current={k === current ? 'page' : undefined} onClick={() => setPage(k)}>
            <span>{icon}</span>{name}
          </button>
        ))}
      </nav>
      {tip >= 0 && <Modal key={tip} title={`Welcome (${tip + 1}/3)`} text={tips[tip]} ok={tip < 2 ? 'Next' : 'Start'} onClose={endTour} onOk={() => tip < 2 ? setTip(tip + 1) : endTour()} />}
    </main>
  )
}
