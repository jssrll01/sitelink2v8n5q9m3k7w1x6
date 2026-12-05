import { useStore } from '../store/store.jsx'
import { Field, Select, Button } from '../components/ui.jsx'
import * as o from '../lib/options.js'
import { httpsUrl } from '../lib/url.js'
import { FaXmark, FaPlus, FaBriefcase } from 'react-icons/fa6'
import { proLook } from './pro.js'

const opts = list => list.map(v => [v, v.charAt(0).toUpperCase() + v.slice(1)])

export default function Design() {
  const { state, set, patch, replace } = useStore()
  const { background: b, style: s, anim: a } = state
  const select = (group, data, key, label, list) => <Select label={label} value={data[key]} options={opts(list)} onChange={v => patch(group, { [key]: v })} />
  const slide = (group, data, key, label, min, max, step = 1) => <Field label={label + ': ' + data[key]} type="range" min={min} max={max} step={step} value={data[key]} onChange={v => patch(group, { [key]: Number(v) })} />
  const paint = (group, data, key, label) => <Field label={label} type="color" value={data[key]} onChange={v => patch(group, { [key]: v })} />
  const stop = (i, part) => patch('background', { stops: b.stops.map((x, n) => n === i ? { ...x, ...part } : x) })
  return (
    <div className="card">
      <Button className="primary wide" onClick={() => replace(proLook(state))}><FaBriefcase /> Apply professional look</Button>
      <h2>Layout</h2>
      <div className="picker">
        {o.layouts.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={state.layout === id} onClick={() => set('layout', id)}>
            <span className={'mini m-' + id} aria-hidden="true"><i /><i /><i /><i /></span>{name}
          </button>
        ))}
      </div>
      <h2>Background</h2>
      {select('background', b, 'type', 'Type', o.backgrounds)}
      {b.stops.map((x, i) => (
        <div className="stop" key={i}>
          <input type="color" aria-label={'Color ' + (i + 1)} value={x.color} onChange={e => stop(i, { color: e.target.value })} />
          <input type="range" aria-label={'Position ' + (i + 1)} min="0" max="100" value={x.pos} onChange={e => stop(i, { pos: Number(e.target.value) })} />
          <Button disabled={b.stops.length <= 2} aria-label="Remove color" onClick={() => patch('background', { stops: b.stops.filter((_, n) => n !== i) })}><FaXmark /></Button>
        </div>
      ))}
      <Button disabled={b.stops.length >= 6} onClick={() => patch('background', { stops: [...b.stops, { color: '#ff5ca8', pos: 100 }] })}><FaPlus /> Color</Button>
      {['image', 'video'].includes(b.type) && <Field label="Direct https link" type="url" value={b.url} error={b.url && !httpsUrl(b.url) ? 'Use an https link' : ''} onChange={url => patch('background', { url })} />}
      {slide('background', b, 'angle', 'Angle', 0, 360)}
      {slide('background', b, 'blur', 'Blur', 0, 30)}
      {paint('background', b, 'overlay', 'Overlay color')}
      {slide('background', b, 'opacity', 'Overlay opacity', 0, 90)}
      {slide('background', b, 'speed', 'Speed', 0.25, 3, 0.25)}
      <h2>Style</h2>
      {select('style', s, 'font', 'Fonts', Object.keys(o.fonts))}
      {paint('style', s, 'text', 'Text color')}
      {paint('style', s, 'accent', 'Accent color')}
      {select('style', s, 'shape', 'Button shape', o.shapes)}
      {select('style', s, 'fill', 'Button style', o.fills)}
      {slide('style', s, 'radius', 'Radius (rounded shape)', 0, 40)}
      {slide('style', s, 'shadow', 'Shadow', 0, 30)}
      {slide('style', s, 'spacing', 'Spacing', 4, 32)}
      {select('style', s, 'align', 'Alignment', o.aligns)}
      {select('style', s, 'social', 'Social button style', o.socialStyles)}
      <h2>Animations</h2>
      {select('anim', a, 'entrance', 'Entrance', o.entrances)}
      {select('anim', a, 'text', 'Name effect', o.textAnims)}
      {select('anim', a, 'button', 'Button effect', o.buttonAnims)}
      {slide('anim', a, 'speed', 'Speed', 0.5, 2, 0.25)}
    </div>
  )
}
