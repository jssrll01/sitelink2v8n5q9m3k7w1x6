import { useState } from 'react'
import { AnimatePresence, Reorder, motion, useDragControls } from 'motion/react'
import { uid } from '../store/defaults.js'
import { Button } from './ui.jsx'

function Row({ item, title, onSet, onCopy, onDelete, children }) {
  const [open, setOpen] = useState(!item.fresh ? false : true)
  const drag = useDragControls()
  return (
    <Reorder.Item value={item.id} as="div" className={'row' + (item.hidden ? ' dim' : '')}
      dragListener={false} dragControls={drag}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
      <div className="row-head">
        <span className="handle" onPointerDown={e => drag.start(e)} aria-hidden="true">⠿</span>
        <button type="button" className="row-title" aria-expanded={open} onClick={() => setOpen(!open)}>
          {title}{item.hidden ? ' (hidden)' : ''}
        </button>
        <span>{open ? '▲' : '▼'}</span>
      </div>
      {open && (
        <motion.div className="row-body" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
          {children(item, onSet)}
          <div className="actions">
            <Button onClick={() => onSet({ hidden: !item.hidden })}>{item.hidden ? 'Show' : 'Hide'}</Button>
            <Button onClick={onCopy}>Duplicate</Button>
            <Button onClick={() => onSet({}, -1)}>Move up</Button>
            <Button onClick={() => onSet({}, 1)}>Move down</Button>
            <Button className="danger" onClick={onDelete}>Delete</Button>
          </div>
        </motion.div>
      )}
    </Reorder.Item>
  )
}

export default function ItemList({ items, onChange, create, addLabel, title, children }) {
  const ids = items.map(i => i.id)
  const edit = (index, part, move) => {
    const next = [...items]
    if (move) {
      const to = index + move
      if (to < 0 || to >= next.length) return
      ;[next[index], next[to]] = [next[to], next[index]]
    } else next[index] = { ...next[index], ...part }
    onChange(next)
  }
  const copy = index => {
    const next = [...items]
    next.splice(index + 1, 0, { ...items[index], id: uid() })
    onChange(next)
  }
  return (
    <div>
      <Reorder.Group as="div" axis="y" values={ids} onReorder={order => onChange(order.map(id => items.find(i => i.id === id)))}>
        <AnimatePresence initial={false}>
          {items.map((item, i) => (
            <Row key={item.id} item={item} title={title(item)}
              onSet={(part, move) => edit(i, part, move)}
              onCopy={() => copy(i)}
              onDelete={() => onChange(items.filter(x => x.id !== item.id))}>
              {children}
            </Row>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {!items.length && <p className="muted">Nothing here yet.</p>}
      <Button className="primary wide" onClick={() => onChange([...items, { id: uid(), fresh: true, hidden: false, ...create() }])}>
        + {addLabel}
      </Button>
    </div>
  )
}
