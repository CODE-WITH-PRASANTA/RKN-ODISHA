import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './YoutubeVideo.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const YOUTUBE_API = `${BASE_API}/youtube-videos`

const PLACEMENTS = ['Home Page', 'Sidebar', 'Gallery', 'Others']
const STATUSES = ['Active', 'Inactive']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const art = (label, from, to) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><text x="160" y="108" text-anchor="middle" font-family="Arial" font-size="52" font-weight="700" fill="#fff">${label}</text></svg>`,
)}`

const getVideoId = (value) => {
  try {
    const url = new URL(value.trim())
    const host = url.hostname.replace(/^(www|m)\./, '')
    let id = null
    if (host === 'youtu.be') id = url.pathname.slice(1)
    else if (host === 'youtube.com') id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
    return /^[\w-]{11}$/.test(id || '') ? id : null
  } catch {
    return null
  }
}

const thumbOf = (v) => (getVideoId(v.url) ? `https://img.youtube.com/vi/${getVideoId(v.url)}/mqdefault.jpg` : v.thumb || art('VIDEO', '#e4042c', '#13174a'))

// Shown when a YouTube thumbnail cannot be loaded
const showFallback = (e) => {
  e.currentTarget.onerror = null
  e.currentTarget.src = art('VIDEO', '#e4042c', '#13174a')
}

/* ---------- Helpers ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromKey = (k) => new Date(`${k}T00:00`)
const formatDate = (v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const formatTime = (v) => new Date(v).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

/* ---------- Icons ---------- */
const paths = {
  chevron: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  first: <path d="m12 18-6-6 6-6M19 18l-6-6 6-6" />,
  last: <path d="m12 18 6-6-6-6M5 18l6-6-6-6" />,
  calendar: <path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5" />,
  filter: <path d="M3 4h18l-7 8.5V20l-4-2v-5.500z" />,
  reset: <path d="M20 11a8 8 0 0 0-14.5-4L3 10M3 4v6h6M4 13a8 8 0 0 0 14.500 4L21 14M21 20v-6h-6" />,
  search: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5" />,
  eye: <path d="M2 12s3.5-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />,
  reply: <path d="M9 5 3 11l6 6M3 11h10c5 0 8 3 8 8" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />,
  check: <path d="m5 12 5 5 9-10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  link: <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />,
  type: <path d="M5 6V4h14v2M12 4v16M9 20h6" />,
  doc: <path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7" />,
  send: <path d="M21 3 3 10l7 3 3 7zM10 13l11-10" />,
  play: <path d="M8 5v14l11-7z" />,
}

const Icon = ({ name, size = 18 }) => (
  <svg className="YoutubeVideo-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths[name]}
  </svg>
)

/* ---------- Close popups on outside click / Escape ---------- */
const usePopup = () => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  return [open, setOpen, ref]
}

/* ---------- Premium dropdown ---------- */
const Dropdown = ({ value, options, onChange, label, up = false, className = '' }) => {
  const [open, setOpen, ref] = usePopup()
  const current = options.find((o) => o.value === value)

  return (
    <div className={`YoutubeVideo-dropdown ${className} ${open ? 'YoutubeVideo-isOpen' : ''}`} ref={ref}>
      <button type="button" className="YoutubeVideo-control" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{current?.label}</span>
        <span className="YoutubeVideo-chevron"><Icon name="chevron" /></span>
      </button>
      {open && (
        <ul className={`YoutubeVideo-pop YoutubeVideo-menu ${up ? 'YoutubeVideo-menuUp' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button type="button" role="option" aria-selected={o.value === value} className="YoutubeVideo-option" onClick={() => { onChange(o.value); setOpen(false) }}>
                {o.label}
                {o.value === value && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---------- Premium calendar (single date or range) ---------- */
const DatePicker = ({ range = false, start, end, onChange, placeholder }) => {
  const [open, setOpen, ref] = usePopup()
  const [view, setView] = useState(new Date())
  const [draft, setDraft] = useState({ start: '', end: '' })
  const [hover, setHover] = useState('')
  const today = toKey(new Date())

  const toggle = () => {
    if (!open) {
      setDraft({ start, end })
      setView(start ? fromKey(start) : new Date())
    }
    setOpen(!open)
  }

  const year = view.getFullYear()
  const month = view.getMonth()
  const offset = new Date(year, month, 1).getDay()
  const days = Array.from({ length: 42 }, (_, i) => new Date(year, month, i - offset + 1))
  const move = (m) => setView(new Date(year, month + m, 1))

  const pick = (key) => {
    if (!range) {
      onChange(key, key)
      setOpen(false)
    } else if (!draft.start || draft.end || key < draft.start) {
      setDraft({ start: key, end: '' })
    } else {
      setDraft({ ...draft, end: key })
    }
  }

  const preset = (daysBack, length = daysBack) => {
    const from = new Date()
    from.setDate(from.getDate() - daysBack)
    const to = new Date(from)
    to.setDate(to.getDate() + length)
    setDraft({ start: toKey(from), end: toKey(to) })
    setView(to)
  }

  const apply = () => {
    onChange(draft.start, draft.end || draft.start)
    setOpen(false)
  }

  const rangeEnd = draft.end || (draft.start && hover > draft.start ? hover : '')

  let text = placeholder
  if (start) text = range && end !== start ? `${formatDate(fromKey(start))} – ${formatDate(fromKey(end))}` : formatDate(fromKey(start))

  return (
    <div className={`YoutubeVideo-datepicker ${open ? 'YoutubeVideo-isOpen' : ''}`} ref={ref}>
      <button type="button" className="YoutubeVideo-control YoutubeVideo-dateControl" aria-expanded={open} onClick={toggle}>
        <Icon name="calendar" />
        <span>{text}</span>
      </button>
      {open && (
        <div className="YoutubeVideo-pop YoutubeVideo-calendar" role="dialog" aria-label="Choose date">
          {range && (
            <div className="YoutubeVideo-presets">
              <button type="button" onClick={() => preset(0)}>Today</button>
              <button type="button" onClick={() => preset(1, 0)}>Yesterday</button>
              <button type="button" onClick={() => preset(6)}>Last 7 days</button>
              <button type="button" onClick={() => preset(29)}>Last 30 days</button>
            </div>
          )}
          <div className="YoutubeVideo-calHead">
            <button type="button" className="YoutubeVideo-calNav" onClick={() => move(-1)} aria-label="Previous month"><Icon name="left" /></button>
            <div className="YoutubeVideo-calTitle">
              <select value={month} aria-label="Month" onChange={(e) => setView(new Date(year, Number(e.target.value), 1))}>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={year} aria-label="Year" onChange={(e) => setView(new Date(Number(e.target.value), month, 1))}>
                {Array.from({ length: 11 }, (_, i) => year - 5 + i).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button type="button" className="YoutubeVideo-calNav" onClick={() => move(1)} aria-label="Next month"><Icon name="right" /></button>
          </div>
          <div className="YoutubeVideo-calGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d} className="YoutubeVideo-weekday">{d}</span>)}
            {days.map((d) => {
              const key = toKey(d)
              const selected = key === draft.start || key === draft.end
              const between = range && rangeEnd && key > draft.start && key < rangeEnd
              return (
                <button
                  type="button"
                  key={key}
                  aria-label={formatDate(d)}
                  aria-pressed={selected}
                  className={['YoutubeVideo-day', d.getMonth() !== month && 'YoutubeVideo-dayMuted', key === today && 'YoutubeVideo-dayToday', between && 'YoutubeVideo-dayBetween', selected && 'YoutubeVideo-daySelected'].filter(Boolean).join(' ')}
                  onMouseEnter={() => setHover(key)}
                  onClick={() => pick(key)}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          {range && (
            <div className="YoutubeVideo-calFoot">
              <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnGhost" onClick={() => { setDraft({ start: '', end: '' }); onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnPrimary" disabled={!draft.start} onClick={apply}>Apply</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Smooth popup ---------- */
const Modal = ({ title, onClose, children }) => {
  const [closing, setClosing] = useState(false)
  const boxRef = useRef(null)
  const close = () => setClosing(true)

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!boxRef.current.contains(document.activeElement)) boxRef.current.focus({ preventScroll: true })
    const onKey = (e) => { if (e.key === 'Escape') setClosing(true) }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
      previousFocus?.focus?.()
    }
  }, [])

  useEffect(() => {
    if (!closing) return undefined
    const timer = setTimeout(onClose, 200)
    return () => clearTimeout(timer)
  }, [closing, onClose])

  return createPortal(
    <div className={`YoutubeVideo-portal YoutubeVideo-overlay ${closing ? 'YoutubeVideo-isClosing' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="YoutubeVideo-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={boxRef}>
        <div className="YoutubeVideo-modalHead">
          <h3>{title}</h3>
          <button type="button" className="YoutubeVideo-modalClose" onClick={close} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="YoutubeVideo-modalBody">{children(close)}</div>
      </div>
    </div>,
    document.body,
  )
}

const Player = ({ url, title }) => (
  <iframe
    className="YoutubeVideo-player"
    src={`https://www.youtube.com/embed/${getVideoId(url)}`}
    title={title || 'YouTube video preview'}
    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
    referrerPolicy="strict-origin-when-cross-origin"
    allowFullScreen
  />
)

const Badge = ({ value }) => (
  <span className={`YoutubeVideo-badge YoutubeVideo-badge${value.replace(' ', '')}`}>
    {value === 'Active' && <Icon name="check" size={15} />}
    {value}
  </span>
)

/* ---------- Add / Edit form ---------- */
const emptyForm = { url: '', title: '', description: '', placement: '', status: 'Active' }

const VideoForm = ({ initial = emptyForm, editing = false, onSave, onCancel }) => {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const videoId = getVideoId(form.url)

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    const url = form.url.trim()
    // Sample rows have no link, so editing them may leave the link empty
    if (!url && !(editing && !initial.url)) next.url = 'YouTube URL is required'
    else if (url && !videoId) next.url = 'Enter a valid YouTube video URL'
    if (!form.title.trim()) next.title = 'Video title is required'
    setErrors(next)
    if (Object.keys(next).length) return
    const ok = await onSave({ ...form, url, title: form.title.trim(), description: form.description.trim(), placement: form.placement || 'Others' })
    if (!editing && ok !== false) setForm(emptyForm)
  }

  const reset = () => { setForm(initial); setErrors({}) }

  const field = (key, label, icon, placeholder, required) => (
    <label className="YoutubeVideo-field">
      <span>{label} {required && <b>*</b>}</span>
      <span className={`YoutubeVideo-inputWrap ${errors[key] ? 'YoutubeVideo-invalid' : ''}`}>
        <Icon name={icon} />
        <input value={form[key]} placeholder={placeholder} aria-invalid={Boolean(errors[key])} onChange={(e) => set(key, e.target.value)} />
      </span>
      {errors[key] && <em>{errors[key]}</em>}
    </label>
  )

  return (
    <form className={`YoutubeVideo-form ${editing ? 'YoutubeVideo-formEdit' : ''}`} onSubmit={submit} noValidate>
      <div className="YoutubeVideo-column">
        {field('url', 'YouTube Video URL', 'link', 'https://www.youtube.com/watch?v=VIDEO_ID', true)}
        {field('title', 'Video Title', 'type', 'Enter video title', true)}
        {videoId ? <Player url={form.url} title={form.title} /> : (
          <div className="YoutubeVideo-placeholder">
            <span className="YoutubeVideo-logo"><Icon name="play" size={22} /></span>
            <strong>YouTube Video Preview</strong>
            <small>Embedded video preview appears here after a valid URL is added.</small>
          </div>
        )}
      </div>
      <div className="YoutubeVideo-column">
        <label className="YoutubeVideo-field">
          <span>Video Description</span>
          <span className="YoutubeVideo-inputWrap YoutubeVideo-textWrap">
            <Icon name="doc" />
            <textarea rows="3" value={form.description} placeholder="Write video description..." onChange={(e) => set('description', e.target.value)} />
          </span>
        </label>
        <div className="YoutubeVideo-field">
          <span>Video Placement</span>
          <Dropdown label="Video Placement" value={form.placement} onChange={(v) => set('placement', v)}
            options={[{ value: '', label: 'Select Placement' }, ...PLACEMENTS.map((p) => ({ value: p, label: p }))]} />
        </div>
        {editing && (
          <div className="YoutubeVideo-field">
            <span>Status</span>
            <Dropdown label="Status" value={form.status} onChange={(v) => set('status', v)} options={STATUSES.map((p) => ({ value: p, label: p }))} />
          </div>
        )}
      </div>
      <div className="YoutubeVideo-formFoot">
        <button type="submit" className="YoutubeVideo-btn YoutubeVideo-btnPrimary">
          <Icon name={editing ? 'check' : 'send'} /> {editing ? 'Save Changes' : 'Add Video'}
        </button>
        <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnSoft" onClick={editing ? onCancel : reset}>
          <Icon name={editing ? 'close' : 'reset'} /> {editing ? 'Cancel' : 'Reset Form'}
        </button>
      </div>
    </form>
  )
}

/* ---------- Filter popup ---------- */
const emptyFilters = { placement: 'all', status: 'all', start: '', end: '' }

const Filter = ({ filters, onApply }) => {
  const [open, setOpen, ref] = usePopup()
  const [draft, setDraft] = useState(filters)
  const count = [filters.placement !== 'all', filters.status !== 'all', Boolean(filters.start)].filter(Boolean).length
  const apply = (value) => { onApply(value); setOpen(false) }

  return (
    <div className={`YoutubeVideo-filter ${open ? 'YoutubeVideo-isOpen' : ''}`} ref={ref}>
      <button type="button" className="YoutubeVideo-filterButton" aria-expanded={open} onClick={() => { setDraft(filters); setOpen(!open) }}>
        <Icon name="filter" /> Filter {count > 0 && <b>{count}</b>}
        <span className="YoutubeVideo-chevron"><Icon name="chevron" size={16} /></span>
      </button>
      {open && (
        <div className="YoutubeVideo-pop YoutubeVideo-filterPanel" role="dialog" aria-label="Filter videos">
          <div className="YoutubeVideo-field">
            <span>Placement</span>
            <Dropdown label="Filter by placement" value={draft.placement} onChange={(placement) => setDraft((d) => ({ ...d, placement }))}
              options={[{ value: 'all', label: 'All Placements' }, ...PLACEMENTS.map((p) => ({ value: p, label: p }))]} />
          </div>
          <div className="YoutubeVideo-field">
            <span>Status</span>
            <Dropdown label="Filter by status" value={draft.status} onChange={(status) => setDraft((d) => ({ ...d, status }))}
              options={[{ value: 'all', label: 'All Status' }, ...STATUSES.map((p) => ({ value: p, label: p }))]} />
          </div>
          <div className="YoutubeVideo-field">
            <span>Added on</span>
            <DatePicker range start={draft.start} end={draft.end} placeholder="Select Date Range" onChange={(start, end) => setDraft((d) => ({ ...d, start, end }))} />
          </div>
          <div className="YoutubeVideo-filterFoot">
            <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnSoft" onClick={() => apply(emptyFilters)}>Clear</button>
            <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnPrimary" onClick={() => apply(draft)}>Apply Filter</button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Main component ---------- */
const YoutubeVideo = () => {
  const [videos, setVideos] = useState([])
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(emptyFilters)
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(5)
  const [modal, setModal] = useState(null) // { type, id }
  const [toast, setToast] = useState(null)

  useEffect(() => {
    fetch(YOUTUBE_API)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setVideos(data))
      .catch(() => setToast({ text: 'Failed to load YouTube videos', key: Date.now() }))
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = (text) => setToast({ text, key: Date.now() })
  const closeModal = useMemo(() => () => setModal(null), [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return videos.filter((v) => {
      const day = v.date.slice(0, 10)
      return (filters.placement === 'all' || v.placement === filters.placement)
        && (filters.status === 'all' || v.status === filters.status)
        && (!filters.start || (day >= filters.start && day <= filters.end))
        && (!q || `${v.title} ${v.description} ${v.placement}`.toLowerCase().includes(q))
    })
  }, [videos, search, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const current = Math.min(page, totalPages)
  const first = (current - 1) * perPage
  const rows = filtered.slice(first, first + perPage)
  const active = videos.find((v) => v.id === modal?.id)

  const addVideo = async (data) => {
    const now = new Date()
    const date = `${toKey(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}`
    try {
      const res = await fetch(YOUTUBE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, date }),
      })
      const created = await res.json()
      if (!res.ok) throw new Error(created.message || 'Failed to add video')
      setVideos((list) => [created, ...list])
      setSearch('')
      setFilters(emptyFilters)
      setPage(1)
      notify('Video added')
      return true
    } catch (err) {
      notify(err.message || 'Failed to add video')
      return false
    }
  }
  const updateVideo = async (data) => {
    try {
      const res = await fetch(`${YOUTUBE_API}/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const updated = await res.json()
      if (!res.ok) throw new Error(updated.message || 'Failed to update video')
      setVideos((list) => list.map((v) => (v.id === updated.id ? updated : v)))
      setModal(null)
      notify('Video updated')
      return true
    } catch (err) {
      notify(err.message || 'Failed to update video')
      return false
    }
  }
  const deleteVideo = async (id) => {
    try {
      const res = await fetch(`${YOUTUBE_API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete video')
      setVideos((list) => list.filter((v) => v.id !== id))
      setModal(null)
      notify('Video deleted')
    } catch {
      notify('Failed to delete video')
    }
  }

  return (
    <div className="YoutubeVideo">
      <section className="YoutubeVideo-card">
        <header className="YoutubeVideo-header">
          <h2><span className="YoutubeVideo-headIcon"><Icon name="plus" /></span> Add YouTube Video</h2>
        </header>
        <VideoForm onSave={addVideo} />
      </section>

      <section className="YoutubeVideo-card">
        <header className="YoutubeVideo-header">
          <h2><span className="YoutubeVideo-headIcon"><Icon name="play" size={14} /></span> YouTube Videos List</h2>
          <div className="YoutubeVideo-tools">
            <label className="YoutubeVideo-search">
              <Icon name="search" />
              <input type="search" value={search} placeholder="Search videos..." aria-label="Search videos" onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
            </label>
            <Filter filters={filters} onApply={(f) => { setFilters(f); setPage(1) }} />
          </div>
        </header>

        <table className="YoutubeVideo-table">
          <thead>
            <tr><th>#</th><th>Thumbnail</th><th>Title</th><th>Description</th><th>Placement</th><th>Status</th><th>Added On</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {rows.map((v, i) => (
              <tr key={v.id}>
                <td className="YoutubeVideo-cellNum">{first + i + 1}</td>
                <td className="YoutubeVideo-cellThumb"><img className="YoutubeVideo-thumb" src={thumbOf(v)} alt="" onError={showFallback} /></td>
                <td className="YoutubeVideo-cellTitle"><p>{v.title}</p></td>
                <td className="YoutubeVideo-cellDesc" data-label="Description"><p>{v.description || '—'}</p></td>
                <td data-label="Placement"><Badge value={v.placement} /></td>
                <td data-label="Status"><Badge value={v.status} /></td>
                <td data-label="Added On"><div className="YoutubeVideo-date">{formatDate(v.date)}<span>{formatTime(v.date)}</span></div></td>
                <td className="YoutubeVideo-cellActions">
                  <div className="YoutubeVideo-actions">
                    {[['view', 'eye', 'View'], ['edit', 'edit', 'Edit'], ['delete', 'trash', 'Delete']].map(([type, icon, label]) => (
                      <button type="button" key={type} className={`YoutubeVideo-action YoutubeVideo-action${label}`} title={label} aria-label={`${label} ${v.title}`} onClick={() => setModal({ type, id: v.id })}>
                        <Icon name={icon} />
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="YoutubeVideo-empty">No videos found. Try another search or filter.</div>}

        <footer className="YoutubeVideo-footer">
          <span>Showing {filtered.length ? first + 1 : 0} to {first + rows.length} of {filtered.length} videos</span>
          <div className="YoutubeVideo-footerRight">
            <nav className="YoutubeVideo-pagination" aria-label="Pagination">
              <button type="button" className="YoutubeVideo-page" aria-label="First page" disabled={current === 1} onClick={() => setPage(1)}><Icon name="first" /></button>
              <button type="button" className="YoutubeVideo-page" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><Icon name="left" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button type="button" key={p} className={`YoutubeVideo-page ${p === current ? 'YoutubeVideo-pageActive' : ''}`} aria-current={p === current ? 'page' : undefined} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button type="button" className="YoutubeVideo-page" aria-label="Next page" disabled={current === totalPages} onClick={() => setPage(current + 1)}><Icon name="right" /></button>
              <button type="button" className="YoutubeVideo-page" aria-label="Last page" disabled={current === totalPages} onClick={() => setPage(totalPages)}><Icon name="last" /></button>
            </nav>
            <Dropdown up className="YoutubeVideo-perPage" label="Videos per page" value={perPage} onChange={(n) => { setPerPage(n); setPage(1) }}
              options={[5, 10, 20, 50].map((n) => ({ value: n, label: `${n} / page` }))} />
          </div>
        </footer>
      </section>

      {modal?.type === 'view' && active && (
        <Modal title="Video Details" onClose={closeModal}>
          {(close) => (
            <div className="YoutubeVideo-details">
              {getVideoId(active.url) ? <Player url={active.url} title={active.title} /> : <img className="YoutubeVideo-cover" src={thumbOf(active)} alt="" onError={showFallback} />}
              <h4>{active.title}</h4>
              <p>{active.description || 'No description.'}</p>
              <div className="YoutubeVideo-meta">
                <Badge value={active.placement} /><Badge value={active.status} />
                <small>{formatDate(active.date)}, {formatTime(active.date)}</small>
              </div>
              {!getVideoId(active.url) && <small>No YouTube link saved yet. Use Edit to add one.</small>}
              <div className="YoutubeVideo-modalFoot">
                <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnPrimary" onClick={close}>Done</button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {modal?.type === 'edit' && active && (
        <Modal title="Edit Video" onClose={closeModal}>
          {(close) => <VideoForm editing initial={active} onSave={updateVideo} onCancel={close} />}
        </Modal>
      )}

      {modal?.type === 'delete' && active && (
        <Modal title="Delete Video" onClose={closeModal}>
          {(close) => (
            <div className="YoutubeVideo-details">
              <p>Delete <strong>{active.title}</strong>? This cannot be undone.</p>
              <div className="YoutubeVideo-modalFoot">
                <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnSoft" onClick={close}>Cancel</button>
                <button type="button" className="YoutubeVideo-btn YoutubeVideo-btnPrimary" onClick={() => deleteVideo(active.id)}><Icon name="trash" /> Delete</button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast && createPortal(
        <div key={toast.key} className="YoutubeVideo-portal YoutubeVideo-toast" role="status"><Icon name="check" /> {toast.text}</div>,
        document.body,
      )}
    </div>
  )
}

export default YoutubeVideo