import { motion } from 'motion/react'
import { Button } from '../components/ui.jsx'

export default function Modal({ title, text, ok, onOk, onClose }) {
  return (
    <motion.div className="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onKeyDown={e => e.key === 'Escape' && onClose()}>
      <motion.div className="modal" role="dialog" aria-modal="true" aria-label={title} initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }}>
        <h2>{title}</h2><p>{text}</p>
        <div className="actions"><Button autoFocus onClick={onClose}>Close</Button><Button className="primary" onClick={onOk}>{ok}</Button></div>
      </motion.div>
    </motion.div>
  )
}
