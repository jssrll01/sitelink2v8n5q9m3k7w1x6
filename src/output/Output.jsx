import { FaDownload } from 'react-icons/fa6'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../store/store.jsx'
import { Button } from '../components/ui.jsx'
import { buildExport, download } from '../lib/pipeline.js'
import { useBuild } from './useBuild.js'
import Preview from '../preview/Preview.jsx'
import Code from './Code.jsx'

export default function Output({ fixed }) {
  const { state } = useStore()
  const [own, setOwn] = useState('preview')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const result = useBuild(state)
  const tab = fixed || own

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      const out = await buildExport(state)
      download(out.html, state.profile.username)
    } catch (e) { setError(e.message) }
    setBusy(false)
  }

  return (
    <div>
      <div className="actions">
        {!fixed && ['preview', 'code'].map(t => <Button key={t} className={t === tab ? 'primary' : ''} onClick={() => setOwn(t)}>{t === 'code' ? 'Code' : 'Preview'}</Button>)}
        <Button className="primary" disabled={busy} onClick={save}><FaDownload /> {busy ? 'Exporting…' : 'Export HTML'}</Button>
      </div>
      {(error || result.error) && <p className="error" role="alert">{error || result.error}</p>}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0, transitionEnd: { transform: 'none' } }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }}>
          {tab === 'code' ? <Code result={result} /> : <Preview html={result.html} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
