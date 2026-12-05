import { useState } from 'react'
import { AnimatePresence, Reorder, useDragControls } from 'motion/react'
import { FaGripVertical, FaChevronDown, FaChevronUp, FaEye, FaEyeSlash, FaCopy, FaTrashCan, FaPlus } from 'react-icons/fa6'
import { uid } from '../store/defaults.js'
import { Button } from './ui.jsx'

function Row({ item, title, onSet, onCopy, onDelete, children }) {
  const [open, setOpen] = useState(!!item.fresh)
  const drag = useDragControls()
  return (
    <Reorder.Item value={item.id} as="div" className={'row' + (item.hidden ? ' dim' : '')} dragListener={false} dragControls={drag}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="row-head">
        <span className="handle" onPointerDown={e => drag.start(e)} aria-hidden="true"><FaGripVertical /></span>
        <button type="button" className="row-title" aria-expanded={open} onClick={() => setOpen(!open)}>{title}{item.hidden ? ' (hidden)' : ''}</button>
        {open ? <FaChevronUp /> : <FaChevronDown />}
      </div>
      {open && (
        <div className="row-body">
          {children(item, onSet)}
          <div className="actions">
            <Button onClick={() => onSet({ hidden: !item.hidden })}>{item.hidden ? <FaEye /> : <FaEyeSlash />} {item.hidden ? 'Show' : 'Hide'}</Button>
            <Button onClick={onCopy}><FaCopy /> Duplicate</Button>
            <Button onClick={() => onSet({}, -1)}>Move up</Button>
            <Button onClick={() => onSet({}, 1)}>Move down</Button>
            <Button className="danger" onClick={onDelete}><FaTrashCan /> Delete</Button>
          </div>
        </div>
      )}
    </Reorder.Item>
  )
}

export default function ItemList({ items, onChange, create, addLabel, title, children }) {
  const edit = (index, part, move) => {
    const next = [...items]
    if (move) {
      const to = index + move
      if (to < 0 || to >= next.length) return
      ;[next[index], next[to]] = [next[to], next[index]]
    } else next[index] = { ...next[index], ...part }
    onChange(next)
  }
  const copy = i => onChange([...items.slice(0, i + 1), { ...items[i], id: uid() }, ...items.slice(i + 1)])
  return (
    <div>
      <Reorder.Group as="div" axis="y" values={items.map(i => i.id)} onReorder={order => onChange(order.map(id => items.find(i => i.id === id)))}>
        <AnimatePresence initial={false}>
          {items.map((item, i) => (
            <Row key={item.id} item={item} title={title(item)} onSet={(part, move) => edit(i, part, move)} onCopy={() => copy(i)} onDelete={() => onChange(items.filter(x => x.id !== item.id))}>{children}</Row>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {!items.length && <p className="muted">Nothing here yet.</p>}
      <Button className="primary wide" onClick={() => onChange([...items, { id: uid(), fresh: true, hidden: false, ...create() }])}><FaPlus /> {addLabel}</Button>
    </div>
  )
}
