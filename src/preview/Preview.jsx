import { useEffect, useRef, useState } from 'react'
import { FaMobileScreen, FaTabletScreenButton, FaDesktop, FaRotateRight, FaExpand, FaXmark } from 'react-icons/fa6'
import { Button } from '../components/ui.jsx'

const devices = { phone: [390, FaMobileScreen], tablet: [768, FaTabletScreenButton], desktop: [1200, FaDesktop] }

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
  const width = devices[device][0]
  const scale = Math.min(1, box.w / width) || 1
  return (
    <section className={'preview card' + (full ? ' full' : '')}>
      <div className="actions">
        {Object.entries(devices).map(([d, [, Icon]]) => <Button key={d} aria-label={d} className={d === device ? 'primary' : ''} onClick={() => setDevice(d)}><Icon /></Button>)}
        <Button aria-label="Replay animations" onClick={() => setRun(run + 1)}><FaRotateRight /></Button>
        <Button aria-label={full ? 'Close full screen' : 'Full screen'} onClick={() => setFull(!full)}>{full ? <FaXmark /> : <FaExpand />}</Button>
      </div>
      <div className="stage" ref={stage}>
        {!html && <div className="skeleton" />}
        <div className="frame" style={{ width: width * scale, height: box.h }}>
          <iframe key={run + device} title="Live preview" sandbox="allow-scripts allow-popups" srcDoc={html} style={{ width, height: box.h / scale, transform: `scale(${scale})` }} />
        </div>
      </div>
    </section>
  )
}
