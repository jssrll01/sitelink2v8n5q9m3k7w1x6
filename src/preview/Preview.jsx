import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/ui.jsx'

const devices = { phone: 390, tablet: 768, desktop: 1200 }

export default function Preview({ html }) {
  const [device, setDevice] = useState('phone')
  const [run, setRun] = useState(0)
  const [full, setFull] = useState(false)
  const [box, setBox] = useState({ w: 360, h: 600 })
  const stage = useRef(null)

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(stage.current)
    return () => ro.disconnect()
  }, [])

  const width = devices[device]
  const scale = Math.min(1, box.w / width) || 1

  return (
    <section className={'preview card' + (full ? ' full' : '')}>
      <div className="actions">
        {Object.keys(devices).map(d => <Button key={d} className={d === device ? 'primary' : ''} onClick={() => setDevice(d)}>{d}</Button>)}
        <Button onClick={() => setRun(run + 1)}>↻ Replay</Button>
        <Button onClick={() => setFull(!full)}>{full ? 'Close' : 'Full screen'}</Button>
      </div>
      <div className="stage" ref={stage}>
        {!html && <div className="skeleton" />}
        <div className="frame" style={{ width: width * scale, height: box.h }}>
          <iframe key={run + device} title="Live preview" sandbox="allow-scripts allow-popups" srcDoc={html}
            style={{ width, height: box.h / scale, transform: `scale(${scale})` }} />
        </div>
      </div>
    </section>
  )
}
