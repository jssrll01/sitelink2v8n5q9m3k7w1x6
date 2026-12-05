import { motion } from 'motion/react'

export function Field({ label, value, onChange, area, error, ...rest }) {
  const Tag = area ? 'textarea' : 'input'
  return (
    <label className="field">
      <span>{label}</span>
      <Tag value={value ?? ''} onChange={e => onChange(e.target.value)} rows={area ? 3 : undefined} {...rest} />
      {error && <small className="error">{error}</small>}
    </label>
  )
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  )
}

export function Switch({ label, checked, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="switch" onClick={() => onChange(!checked)}>
      <span>{label}</span>
      <i><motion.b animate={{ x: checked ? 20 : 0 }} /></i>
    </button>
  )
}

export function Button({ children, className = '', ...rest }) {
  return (
    <motion.button type="button" className={'btn ' + className} whileTap={{ scale: 0.94 }} whileHover={{ y: -2 }} {...rest}>
      {children}
    </motion.button>
  )
}
