import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../store/store.jsx'
import { Field, Select, Switch } from '../components/ui.jsx'
import ItemList from '../components/ItemList.jsx'
import { platforms, detectPlatform } from '../lib/platforms.js'
import { safeUrl, httpsUrl } from '../lib/url.js'

const urlError = v => v && !safeUrl(v) ? 'Use https, http, mailto or tel' : ''
const httpsError = v => v && !httpsUrl(v) ? 'Use an https link' : ''

function Photo({ photo }) {
  const src = httpsUrl(photo.url)
  const [ok, setOk] = useState(false)
  useEffect(() => {
    setOk(false)
    if (!src) return
    const img = new Image()
    img.onload = () => setOk(true)
    img.src = src
    return () => { img.onload = null }
  }, [src])
  if (!src || !ok) return null
  const radius = { circle: '50%', rounded: '24%', square: '0' }[photo.shape]
  return (
    <img className={'photo' + (photo.ring ? ' ring' : '')} src={src} alt="Profile"
      style={{ width: photo.size, height: photo.size, borderRadius: radius, borderWidth: photo.border,
        boxShadow: photo.glow ? '0 0 32px var(--accent)' : 'none' }} />
  )
}

function Profile() {
  const { state, patch } = useStore()
  const { profile, photo } = state
  const f = (key, label, area) => <Field key={key} label={label} area={area} value={profile[key]} onChange={v => patch('profile', { [key]: v })} />
  return (
    <>
      <h2>Profile photo</h2>
      <Photo photo={photo} />
      <Field label="Image link (Cloudinary, ImageKit, any host)" type="url" value={photo.url}
        error={httpsError(photo.url)} onChange={url => patch('photo', { url })} />
      <Select label="Shape" value={photo.shape} onChange={shape => patch('photo', { shape })}
        options={[['circle', 'Circle'], ['rounded', 'Rounded'], ['square', 'Square']]} />
      <Field label={'Size: ' + photo.size + 'px'} type="range" min="64" max="200" value={photo.size} onChange={v => patch('photo', { size: Number(v) })} />
      <Field label={'Border: ' + photo.border + 'px'} type="range" min="0" max="10" value={photo.border} onChange={v => patch('photo', { border: Number(v) })} />
      <Switch label="Glow" checked={photo.glow} onChange={glow => patch('photo', { glow })} />
      <Switch label="Animated ring" checked={photo.ring} onChange={ring => patch('photo', { ring })} />
      <h2>About you</h2>
      {f('name', 'Display name')}{f('username', 'Username')}{f('headline', 'Headline')}{f('bio', 'Bio', true)}
      {f('pronouns', 'Pronouns')}{f('occupation', 'Occupation')}{f('company', 'Company')}{f('location', 'Location')}{f('address', 'Address', true)}
    </>
  )
}

const infoTypes = [['email', 'Email'], ['phone', 'Phone'], ['address', 'Address'], ['birthday', 'Birthday'], ['website', 'Website'], ['school', 'School'], ['custom', 'Custom']]
const inputType = { email: 'email', phone: 'tel', birthday: 'date', website: 'url' }

function Info() {
  const { state, set } = useStore()
  return (
    <ItemList items={state.info} onChange={v => set('info', v)} addLabel="Add info"
      create={() => ({ type: 'custom', label: '', value: '' })}
      title={i => i.label || infoTypes.find(t => t[0] === i.type)?.[1] || 'Info'}>
      {(i, edit) => <>
        <Select label="Type" value={i.type} options={infoTypes} onChange={type => edit({ type, value: '' })} />
        <Field label="Label" value={i.label} onChange={label => edit({ label })} />
        <Field label="Value" type={inputType[i.type] || 'text'} value={i.value} onChange={value => edit({ value })} />
      </>}
    </ItemList>
  )
}

function Socials() {
  const { state, set } = useStore()
  const options = Object.entries(platforms).map(([k, [name]]) => [k, name])
  return (
    <ItemList items={state.socials} onChange={v => set('socials', v)} addLabel="Add social"
      create={() => ({ platform: 'custom', url: '' })}
      title={s => platforms[s.platform]?.[0] || 'Social'}>
      {(s, edit) => <>
        <Field label="URL (mailto: for email, tel: for phone)" value={s.url} error={urlError(s.url)}
          onChange={url => edit({ url, platform: detectPlatform(url) || s.platform })} />
        <Select label="Platform" value={s.platform} options={options} onChange={platform => edit({ platform })} />
      </>}
    </ItemList>
  )
}

function Links() {
  const { state, set } = useStore()
  return (
    <ItemList items={state.links} onChange={v => set('links', v)} addLabel="Add link"
      create={() => ({ title: '', url: '', description: '', icon: '🔗', thumb: '', highlight: 'none' })}
      title={l => l.title || 'Untitled link'}>
      {(l, edit) => <>
        <Field label="Title" value={l.title} onChange={title => edit({ title })} />
        <Field label="URL" type="url" value={l.url} error={urlError(l.url)} onChange={url => edit({ url })} />
        <Field label="Description" value={l.description} onChange={description => edit({ description })} />
        <Field label="Icon or emoji" value={l.icon} onChange={icon => edit({ icon })} />
        <Field label="Thumbnail URL" type="url" value={l.thumb} error={httpsError(l.thumb)} onChange={thumb => edit({ thumb })} />
        <Select label="Highlight" value={l.highlight} onChange={highlight => edit({ highlight })}
          options={[['none', 'None'], ['pulse', 'Pulse'], ['shine', 'Shine'], ['glow', 'Glow'], ['trace', 'Border trace']]} />
      </>}
    </ItemList>
  )
}

const blockTypes = [['header', 'Section header'], ['text', 'Text'], ['divider', 'Divider'], ['image', 'Image URL'], ['embed', 'YouTube or Spotify'], ['faq', 'FAQ'], ['skills', 'Skills tags']]
const blockLabel = { header: 'Heading', text: 'Text', image: 'Image link (https)', embed: 'Video or track link (https)', faq: 'Answer', skills: 'Skills, separated by commas' }

function Blocks() {
  const { state, set } = useStore()
  return (
    <ItemList items={state.blocks} onChange={v => set('blocks', v)} addLabel="Add block"
      create={() => ({ type: 'text', title: '', content: '' })}
      title={b => blockTypes.find(t => t[0] === b.type)?.[1] || 'Block'}>
      {(b, edit) => <>
        <Select label="Type" value={b.type} options={blockTypes} onChange={type => edit({ type, content: '', title: '' })} />
        {b.type === 'faq' && <Field label="Question" value={b.title} onChange={title => edit({ title })} />}
        {b.type !== 'divider' && <Field label={blockLabel[b.type]} area={['text', 'faq'].includes(b.type)} value={b.content}
          error={['image', 'embed'].includes(b.type) ? httpsError(b.content) : ''} onChange={content => edit({ content })} />}
      </>}
    </ItemList>
  )
}

const tabs = { Profile, Info, Socials, Links, Blocks }

export default function Editor() {
  const [tab, setTab] = useState('Profile')
  const Panel = tabs[tab]
  return (
    <section>
      <nav className="tabs">
        {Object.keys(tabs).map(t => (
          <button key={t} type="button" className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>
            {t === tab && <motion.i layoutId="pill" />}<span>{t}</span>
          </button>
        ))}
      </nav>
      <AnimatePresence mode="wait">
        <motion.div key={tab} className="card" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
          <Panel />
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
