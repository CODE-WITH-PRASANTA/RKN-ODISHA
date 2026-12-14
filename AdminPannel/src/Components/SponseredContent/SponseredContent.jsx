import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './SponseredContent.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const SPONSORED_API = `${BASE_API}/sponsored`

const PLACEMENTS = ['Home Page', 'Sidebar', 'Gallery', 'Footer', 'Others']
const PLACEMENT_ICONS = { 'Home Page': 'home', Sidebar: 'sidebar', Gallery: 'gallery', Footer: 'footer', Others: 'others' }
const STATUSES = ['Active', 'Inactive']
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Only normal web links are allowed (blocks "javascript:" and other unsafe links)
const isWebLink = (value) => {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.')
  } catch {
    return false
  }
}

const formatViews = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n))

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
  upload: <path d="M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.500 4.500 0 0 1-1 9M12 21v-9M8.500 15.500 12 12l3.500 3.500" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  home: <path d="M3 11 12 3l9 8M5 9.500V21h5v-6h4v6h5V9.500" />,
  sidebar: <path d="M4 4h16v16H4zM4 10h16M4 15h16M10 4v16M15 4v16" />,
  gallery: <path d="M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M8.500 8h.01" />,
  footer: <path d="M4 4h16v16H4zM4 15h16" />,
  others: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  play: <path d="M8 5v14l11-7z" />,
}

const Icon = ({ name, size = 18 }) => (
  <svg className="SponseredContent-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    <div className={`SponseredContent-dropdown ${className} ${open ? 'SponseredContent-isOpen' : ''}`} ref={ref}>
      <button type="button" className="SponseredContent-control" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="SponseredContent-value">
          {current?.icon && <Icon name={current.icon} />}
          {current?.label}
        </span>
        <span className="SponseredContent-chevron"><Icon name="chevron" /></span>
      </button>
      {open && (
        <ul className={`SponseredContent-pop SponseredContent-menu ${up ? 'SponseredContent-menuUp' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button type="button" role="option" aria-selected={o.value === value} className="SponseredContent-option" onClick={() => { onChange(o.value); setOpen(false) }}>
                <span className="SponseredContent-value">
                  {o.icon && <Icon name={o.icon} />}
                  {o.label}
                </span>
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
const DatePicker = ({ range = false, start, end, onChange, placeholder, min = '' }) => {
  const [open, setOpen, ref] = usePopup()
  const [view, setView] = useState(new Date())
  const [draft, setDraft] = useState({ start: '', end: '' })
  const [hover, setHover] = useState('')
  const today = toKey(new Date())

  const toggle = () => {
    if (!open) {
      setDraft({ start, end })
      setView(start || min ? fromKey(start || min) : new Date())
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
    <div className={`SponseredContent-datepicker ${open ? 'SponseredContent-isOpen' : ''}`} ref={ref}>
      <button type="button" className="SponseredContent-control SponseredContent-dateControl" aria-expanded={open} onClick={toggle}>
        <Icon name="calendar" />
        <span>{text}</span>
      </button>
      {open && (
        <div className="SponseredContent-pop SponseredContent-calendar" role="dialog" aria-label="Choose date">
          {range && (
            <div className="SponseredContent-presets">
              <button type="button" onClick={() => preset(0)}>Today</button>
              <button type="button" onClick={() => preset(1, 0)}>Yesterday</button>
              <button type="button" onClick={() => preset(6)}>Last 7 days</button>
              <button type="button" onClick={() => preset(29)}>Last 30 days</button>
            </div>
          )}
          <div className="SponseredContent-calHead">
            <button type="button" className="SponseredContent-calNav" onClick={() => move(-1)} aria-label="Previous month"><Icon name="left" /></button>
            <div className="SponseredContent-calTitle">
              <select value={month} aria-label="Month" onChange={(e) => setView(new Date(year, Number(e.target.value), 1))}>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={year} aria-label="Year" onChange={(e) => setView(new Date(Number(e.target.value), month, 1))}>
                {Array.from({ length: 11 }, (_, i) => year - 5 + i).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button type="button" className="SponseredContent-calNav" onClick={() => move(1)} aria-label="Next month"><Icon name="right" /></button>
          </div>
          <div className="SponseredContent-calGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d} className="SponseredContent-weekday">{d}</span>)}
            {days.map((d) => {
              const key = toKey(d)
              const selected = key === draft.start || key === draft.end
              const between = range && rangeEnd && key > draft.start && key < rangeEnd
              return (
                <button
                  type="button"
                  key={key}
                  disabled={Boolean(min) && key < min}
                  aria-label={formatDate(d)}
                  aria-pressed={selected}
                  className={['SponseredContent-day', d.getMonth() !== month && 'SponseredContent-dayMuted', key === today && 'SponseredContent-dayToday', between && 'SponseredContent-dayBetween', selected && 'SponseredContent-daySelected'].filter(Boolean).join(' ')}
                  onMouseEnter={() => setHover(key)}
                  onClick={() => pick(key)}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          {!range && (
            <div className="SponseredContent-calFoot">
              <button type="button" className="SponseredContent-btn SponseredContent-btnGhost" onClick={() => { onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="SponseredContent-btn SponseredContent-btnPrimary" disabled={Boolean(min) && today < min} onClick={() => pick(today)}>Today</button>
            </div>
          )}
          {range && (
            <div className="SponseredContent-calFoot">
              <button type="button" className="SponseredContent-btn SponseredContent-btnGhost" onClick={() => { setDraft({ start: '', end: '' }); onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="SponseredContent-btn SponseredContent-btnPrimary" disabled={!draft.start} onClick={apply}>Apply</button>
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
    <div className={`SponseredContent-portal SponseredContent-overlay ${closing ? 'SponseredContent-isClosing' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="SponseredContent-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={boxRef}>
        <div className="SponseredContent-modalHead">
          <h3>{title}</h3>
          <button type="button" className="SponseredContent-modalClose" onClick={close} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="SponseredContent-modalBody">{children(close)}</div>
      </div>
    </div>,
    document.body,
  )
}

const Badge = ({ value }) => (
  <span className={`SponseredContent-badge SponseredContent-badge${value.replace(' ', '')}`}>
    {value === 'Active' && <Icon name="check" size={15} />}
    {value === 'Inactive' && <Icon name="close" size={14} />}
    {value}
  </span>
)

/* ---------- Image upload (click or drag and drop) ---------- */
const ImageUpload = ({ value, error, onChange, onError }) => {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const read = (file) => {
    if (!file) return
    if (!IMAGE_TYPES.includes(file.type)) return onError('Only JPG, PNG or WEBP images are allowed')
    if (file.size > MAX_SIZE) return onError('Image must be 2MB or smaller')
    const reader = new FileReader()
    reader.onload = () => onChange(reader.result, file)
    reader.readAsDataURL(file)
  }

  return (
    <div className="SponseredContent-field SponseredContent-areaImage">
      <span>Featured Image <b>*</b></span>
      <div
        className={`SponseredContent-upload ${dragging ? 'SponseredContent-dragging' : ''} ${error ? 'SponseredContent-invalid' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); read(e.dataTransfer.files[0]) }}
      >
        <button type="button" className="SponseredContent-uploadButton" onClick={() => inputRef.current.click()} aria-label={value ? 'Change image' : 'Upload image'}>
          {value ? <img src={value} alt="Selected featured image" /> : (
            <>
              <Icon name="upload" size={38} />
              <strong>Click to upload image</strong>
              <small>Supports: JPG, PNG, WEBP (Max: 2MB)</small>
            </>
          )}
        </button>
        {value && (
          <button type="button" className="SponseredContent-removeImage" onClick={() => onChange('', null)} aria-label="Remove image">
            <Icon name="close" size={16} />
          </button>
        )}
        <input ref={inputRef} type="file" hidden accept={IMAGE_TYPES.join(',')} onChange={(e) => { read(e.target.files[0]); e.target.value = '' }} />
      </div>
      {error && <em>{error}</em>}
    </div>
  )
}

/* ---------- Add / Edit form ---------- */
const emptyForm = { title: '', sponsor: '', placement: 'Sidebar', link: '', image: '', imageFile: null, startDate: '', endDate: '', status: 'Active' }

const toForm = (ad) => ({ ...ad, imageFile: null, startDate: ad.start.slice(0, 10), endDate: ad.end.slice(0, 10) })

const ContentForm = ({ ad, onSave, onCancel }) => {
  const editing = Boolean(ad)
  const [form, setForm] = useState(() => (editing ? toForm(ad) : emptyForm))
  const [errors, setErrors] = useState({})

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '' }))
  }

  const setStartDate = (value) => {
    // An end date before the new start date is cleared
    setForm((f) => ({ ...f, startDate: value, endDate: f.endDate && f.endDate < value ? '' : f.endDate }))
    setErrors((e) => ({ ...e, startDate: '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    const link = form.link.trim()
    if (!form.title.trim()) next.title = 'Title is required'
    if (!form.sponsor.trim()) next.sponsor = 'Sponsor name is required'
    if (!form.image && !form.imageFile) next.image = 'Image is required'
    if (!link) next.link = 'Link is required'
    else if (!isWebLink(link)) next.link = 'Enter a valid link starting with https://'
    if (!form.startDate) next.startDate = 'Select a start date'
    if (!form.endDate) next.endDate = 'Select an end date'
    setErrors(next)
    if (Object.keys(next).length) return

    const { startDate, endDate, ...rest } = form
    const ok = await onSave({
      ...rest,
      title: form.title.trim(),
      sponsor: form.sponsor.trim(),
      link,
      start: `${startDate}T${ad?.start.slice(11) || '09:00'}`,
      end: `${endDate}T${ad?.end.slice(11) || '23:59'}`,
    })
    if (!editing && ok !== false) setForm(emptyForm)
  }

  const reset = () => { setForm(editing ? toForm(ad) : emptyForm); setErrors({}) }

  const dateField = (key, label, placeholder, onChange, min) => (
    <div className={`SponseredContent-field SponseredContent-area-${key} ${errors[key] ? 'SponseredContent-hasError' : ''}`}>
      <span>{label} <b>*</b></span>
      <DatePicker start={form[key]} end={form[key]} min={min} placeholder={placeholder} onChange={onChange} />
      {errors[key] && <em>{errors[key]}</em>}
    </div>
  )

  return (
    <form className={`SponseredContent-form ${editing ? 'SponseredContent-formEdit' : ''}`} onSubmit={submit} noValidate>
      <label className="SponseredContent-field SponseredContent-area-title">
        <span>Content Title <b>*</b></span>
        <span className={`SponseredContent-inputWrap ${errors.title ? 'SponseredContent-invalid' : ''}`}>
          <input value={form.title} maxLength="100" placeholder="Enter sponsored content title..." onChange={(e) => set('title', e.target.value)} />
        </span>
        {errors.title && <em>{errors.title}</em>}
      </label>

      <label className="SponseredContent-field SponseredContent-area-sponsor">
        <span>Sponsor Name <b>*</b></span>
        <span className={`SponseredContent-inputWrap ${errors.sponsor ? 'SponseredContent-invalid' : ''}`}>
          <input value={form.sponsor} maxLength="100" placeholder="Enter sponsor name..." onChange={(e) => set('sponsor', e.target.value)} />
        </span>
        {errors.sponsor && <em>{errors.sponsor}</em>}
      </label>

      <div className="SponseredContent-field SponseredContent-area-placement">
        <span>Ad Placement <b>*</b></span>
        <Dropdown label="Ad Placement" value={form.placement} onChange={(v) => set('placement', v)}
          options={PLACEMENTS.map((p) => ({ value: p, label: p, icon: PLACEMENT_ICONS[p] }))} />
      </div>

      <ImageUpload
        value={form.image}
        error={errors.image}
        onChange={(v, file) => {
          setForm((f) => ({ ...f, image: v, imageFile: file || null }))
          setErrors((e) => ({ ...e, image: '' }))
        }}
        onError={(message) => setErrors((e) => ({ ...e, image: message }))}
      />

      <label className="SponseredContent-field SponseredContent-area-link">
        <span>Content Link <b>*</b></span>
        <span className={`SponseredContent-inputWrap ${errors.link ? 'SponseredContent-invalid' : ''}`}>
          <Icon name="link" />
          <input type="url" value={form.link} placeholder="Enter URL (https://...)" onChange={(e) => set('link', e.target.value)} />
        </span>
        {errors.link && <em>{errors.link}</em>}
      </label>

      {dateField('startDate', 'Start Date', 'Select start date', setStartDate)}
      {dateField('endDate', 'End Date', 'Select end date', (v) => set('endDate', v), form.startDate)}

      {editing && (
        <div className="SponseredContent-field SponseredContent-area-status">
          <span>Status</span>
          <Dropdown label="Status" value={form.status} onChange={(v) => set('status', v)} options={STATUSES.map((p) => ({ value: p, label: p }))} />
        </div>
      )}

      <div className="SponseredContent-formFoot">
        <button type="submit" className="SponseredContent-btn SponseredContent-btnPrimary">
          <Icon name={editing ? 'check' : 'send'} /> {editing ? 'Save Changes' : 'Add Sponsored Content'}
        </button>
        <button type="button" className="SponseredContent-btn SponseredContent-btnSoft" onClick={editing ? onCancel : reset}>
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
    <div className={`SponseredContent-filter ${open ? 'SponseredContent-isOpen' : ''}`} ref={ref}>
      <button type="button" className="SponseredContent-filterButton" aria-expanded={open} onClick={() => { setDraft(filters); setOpen(!open) }}>
        <Icon name="filter" /> Filter {count > 0 && <b>{count}</b>}
        <span className="SponseredContent-chevron"><Icon name="chevron" size={16} /></span>
      </button>
      {open && (
        <div className="SponseredContent-pop SponseredContent-filterPanel" role="dialog" aria-label="Filter sponsored content">
          <div className="SponseredContent-field">
            <span>Placement</span>
            <Dropdown label="Filter by placement" value={draft.placement} onChange={(placement) => setDraft((d) => ({ ...d, placement }))}
              options={[{ value: 'all', label: 'All Placements' }, ...PLACEMENTS.map((p) => ({ value: p, label: p }))]} />
          </div>
          <div className="SponseredContent-field">
            <span>Status</span>
            <Dropdown label="Filter by status" value={draft.status} onChange={(status) => setDraft((d) => ({ ...d, status }))}
              options={[{ value: 'all', label: 'All Status' }, ...STATUSES.map((p) => ({ value: p, label: p }))]} />
          </div>
          <div className="SponseredContent-field">
            <span>Running between</span>
            <DatePicker range start={draft.start} end={draft.end} placeholder="Select Date Range" onChange={(start, end) => setDraft((d) => ({ ...d, start, end }))} />
          </div>
          <div className="SponseredContent-filterFoot">
            <button type="button" className="SponseredContent-btn SponseredContent-btnSoft" onClick={() => apply(emptyFilters)}>Clear</button>
            <button type="button" className="SponseredContent-btn SponseredContent-btnPrimary" onClick={() => apply(draft)}>Apply Filter</button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Main component ---------- */
const SponseredContent = () => {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState('default')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(5)
  const [modal, setModal] = useState(null) // { type, id }
  const [editingItem, setEditingItem] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [toast, setToast] = useState(null)
  const formCardRef = useRef(null)

  useEffect(() => {
    fetch(SPONSORED_API)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setItems(data))
      .catch(() => setToast({ text: 'Failed to load sponsored content', key: Date.now() }))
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
    const list = items.filter((a) => (
      (filters.placement === 'all' || a.placement === filters.placement)
      && (filters.status === 'all' || a.status === filters.status)
      // show ads that run on any day inside the selected range
      && (!filters.start || (a.start.slice(0, 10) <= filters.end && a.end.slice(0, 10) >= filters.start))
      && (!q || `${a.title} ${a.sponsor} ${a.placement} ${a.link}`.toLowerCase().includes(q))
    ))
    if (sort !== 'default') list.sort((a, b) => (sort === 'high' ? b.views - a.views : a.views - b.views))
    return list
  }, [items, search, filters, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const current = Math.min(page, totalPages)
  const first = (current - 1) * perPage
  const rows = filtered.slice(first, first + perPage)
  const active = items.find((a) => a.id === modal?.id)

  const changeSort = (value) => { setSort(value); setPage(1) }
  const addItem = async (data) => {
    try {
      const body = new FormData()
      body.append('title', data.title)
      body.append('sponsor', data.sponsor)
      body.append('placement', data.placement)
      body.append('link', data.link)
      body.append('start', data.start)
      body.append('end', data.end)
      body.append('status', data.status || 'Active')
      if (data.imageFile) body.append('image', data.imageFile)

      const res = await fetch(SPONSORED_API, { method: 'POST', body })
      const created = await res.json()
      if (!res.ok) throw new Error(created.message || 'Failed to add sponsored content')

      setItems((list) => [created, ...list])
      setSearch('')
      setFilters(emptyFilters)
      setSort('default')
      setPage(1)
      notify('Sponsored content added')
      return true
    } catch (err) {
      notify(err.message || 'Failed to add sponsored content')
      return false
    }
  }
  const updateItem = async (data) => {
    try {
      const body = new FormData()
      body.append('title', data.title)
      body.append('sponsor', data.sponsor)
      body.append('placement', data.placement)
      body.append('link', data.link)
      body.append('start', data.start)
      body.append('end', data.end)
      body.append('status', data.status || 'Active')
      if (data.imageFile) body.append('image', data.imageFile)
      else if (!data.image) body.append('image', '')

      const res = await fetch(`${SPONSORED_API}/${data.id}`, { method: 'PUT', body })
      const updated = await res.json()
      if (!res.ok) throw new Error(updated.message || 'Failed to update sponsored content')

      setItems((list) => list.map((a) => (a.id === updated.id ? updated : a)))
      setEditingItem(null)
      notify('Sponsored content updated')
      return true
    } catch (err) {
      notify(err.message || 'Failed to update sponsored content')
      return false
    }
  }
  const deleteItem = async (id) => {
    try {
      const res = await fetch(`${SPONSORED_API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete sponsored content')
      setItems((list) => list.filter((a) => a.id !== id))
      if (editingItem?.id === id) setEditingItem(null)
      setModal(null)
      notify('Sponsored content deleted')
    } catch {
      notify('Failed to delete sponsored content')
    }
  }
  const startEdit = (item) => {
    setEditingItem(item)
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const toggleItemStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active'
    setTogglingId(item.id)
    try {
      const res = await fetch(`${SPONSORED_API}/${item.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const updated = await res.json()
      if (!res.ok) throw new Error(updated.message || 'Failed to update status')
      setItems((list) => list.map((a) => (a.id === updated.id ? updated : a)))
      notify(`${updated.title} is now ${updated.status}`)
    } catch (err) {
      notify(err.message || 'Failed to update status')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="SponseredContent">
      <section ref={formCardRef} className="SponseredContent-card">
        <header className="SponseredContent-header">
          <h2><span className="SponseredContent-headIcon"><Icon name={editingItem ? 'edit' : 'plus'} /></span> {editingItem ? 'Edit Sponsored Content' : 'Add Sponsored Content'}</h2>
        </header>
        <ContentForm
          key={editingItem?.id || 'new'}
          ad={editingItem}
          onSave={editingItem ? updateItem : addItem}
          onCancel={editingItem ? () => setEditingItem(null) : undefined}
        />
      </section>

      <section className="SponseredContent-card">
        <header className="SponseredContent-header">
          <h2><Icon name="list" size={22} /> Sponsored Content List</h2>
          <div className="SponseredContent-tools">
            <label className="SponseredContent-search">
              <Icon name="search" />
              <input type="search" value={search} placeholder="Search sponsored content..." aria-label="Search sponsored content" onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
            </label>
            <Filter filters={filters} onApply={(f) => { setFilters(f); setPage(1) }} />
          </div>
        </header>

        <div className="SponseredContent-sortBar">
          <Dropdown label="Sort by views" value={sort} onChange={changeSort}
            options={[{ value: 'default', label: 'Sort: Default' }, { value: 'high', label: 'Views: High to low' }, { value: 'low', label: 'Views: Low to high' }]} />
        </div>

        <table className="SponseredContent-table">
          <thead>
            <tr>
              <th>#</th><th>Thumbnail</th><th>Title</th><th>Sponsor Name</th><th>Placement</th><th>Link</th><th>Start Date</th><th>End Date</th><th>Status</th>
              <th aria-sort={sort === 'high' ? 'descending' : sort === 'low' ? 'ascending' : 'none'}>
                <button type="button" className={`SponseredContent-sort SponseredContent-sort-${sort}`} onClick={() => changeSort(sort === 'high' ? 'low' : 'high')}>
                  Views <Icon name="chevron" size={14} />
                </button>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a, i) => (
              <tr key={a.id}>
                <td className="SponseredContent-cellNum">{first + i + 1}</td>
                <td className="SponseredContent-cellThumb"><img className="SponseredContent-thumb" src={a.image} alt="" /></td>
                <td className="SponseredContent-cellTitle"><p>{a.title}</p></td>
                <td data-label="Sponsor Name">{a.sponsor}</td>
                <td data-label="Placement"><Badge value={a.placement} /></td>
                <td data-label="Link">
                  <a className="SponseredContent-link" href={a.link} target="_blank" rel="noopener noreferrer" title={a.link}>
                    <Icon name="external" size={16} /><span>{a.link}</span>
                  </a>
                </td>
                <td data-label="Start Date"><div className="SponseredContent-date">{formatDate(a.start)}<span>{formatTime(a.start)}</span></div></td>
                <td data-label="End Date"><div className="SponseredContent-date">{formatDate(a.end)}<span>{formatTime(a.end)}</span></div></td>
                <td data-label="Status">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={a.status === 'Active'}
                    aria-label={`Toggle ${a.title} status`}
                    disabled={togglingId === a.id}
                    className={`SponseredContent-toggle SponseredContent-toggle${a.status}`}
                    onClick={() => toggleItemStatus(a)}
                  >
                    <span className="SponseredContent-toggleTrack" aria-hidden="true">
                      <span className="SponseredContent-toggleThumb" />
                    </span>
                    <span>{a.status}</span>
                  </button>
                </td>
                <td data-label="Views"><strong>{formatViews(a.views)}</strong></td>
                <td className="SponseredContent-cellActions">
                  <div className="SponseredContent-actions">
                    {[['view', 'eye', 'View'], ['edit', 'edit', 'Edit'], ['delete', 'trash', 'Delete']].map(([type, icon, label]) => (
                      <button type="button" key={type} className={`SponseredContent-action SponseredContent-action${label}`} title={label} aria-label={`${label} ${a.title}`}
                        onClick={() => (type === 'edit' ? startEdit(a) : setModal({ type, id: a.id }))}>
                        <Icon name={icon} />
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="SponseredContent-empty">No sponsored content found. Try another search or filter.</div>}
        <footer className="SponseredContent-footer">
          <span>Showing {filtered.length ? first + 1 : 0} to {first + rows.length} of {filtered.length} sponsored content</span>
          <div className="SponseredContent-footerRight">
            <nav className="SponseredContent-pagination" aria-label="Pagination">
              <button type="button" className="SponseredContent-page" aria-label="First page" disabled={current === 1} onClick={() => setPage(1)}><Icon name="first" /></button>
              <button type="button" className="SponseredContent-page" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><Icon name="left" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button type="button" key={p} className={`SponseredContent-page ${p === current ? 'SponseredContent-pageActive' : ''}`} aria-current={p === current ? 'page' : undefined} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button type="button" className="SponseredContent-page" aria-label="Next page" disabled={current === totalPages} onClick={() => setPage(current + 1)}><Icon name="right" /></button>
              <button type="button" className="SponseredContent-page" aria-label="Last page" disabled={current === totalPages} onClick={() => setPage(totalPages)}><Icon name="last" /></button>
            </nav>
            <Dropdown up className="SponseredContent-perPage" label="Rows per page" value={perPage} onChange={(n) => { setPerPage(n); setPage(1) }}
              options={[5, 10, 20, 50].map((n) => ({ value: n, label: `${n} / page` }))} />
          </div>
        </footer>
      </section>

      {modal?.type === 'view' && active && (
        <Modal title="Content Details" onClose={closeModal}>
          {(close) => (
            <div className="SponseredContent-details">
              <img className="SponseredContent-cover" src={active.image} alt={active.title} />
              <h4>{active.title}</h4>
              <p>Sponsored by <strong>{active.sponsor}</strong></p>
              <div className="SponseredContent-meta"><Badge value={active.placement} /><Badge value={active.status} /></div>
              <dl>
                <dt>Start</dt><dd>{formatDate(active.start)}, {formatTime(active.start)}</dd>
                <dt>End</dt><dd>{formatDate(active.end)}, {formatTime(active.end)}</dd>
                <dt>Views</dt><dd>{active.views.toLocaleString('en-IN')}</dd>
              </dl>
              <a className="SponseredContent-link" href={active.link} target="_blank" rel="noopener noreferrer"><Icon name="external" size={16} /><span>{active.link}</span></a>
              <div className="SponseredContent-modalFoot">
                <button type="button" className="SponseredContent-btn SponseredContent-btnPrimary" onClick={close}>Done</button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {modal?.type === 'delete' && active && (
        <Modal title="Delete Sponsored Content" onClose={closeModal}>
          {(close) => (
            <div className="SponseredContent-details">
              <p>Delete <strong>{active.title}</strong>? This cannot be undone.</p>
              <div className="SponseredContent-modalFoot">
                <button type="button" className="SponseredContent-btn SponseredContent-btnSoft" onClick={close}>Cancel</button>
                <button type="button" className="SponseredContent-btn SponseredContent-btnPrimary" onClick={() => deleteItem(active.id)}><Icon name="trash" /> Delete</button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast && createPortal(
        <div key={toast.key} className="SponseredContent-portal SponseredContent-toast" role="status"><Icon name="check" /> {toast.text}</div>,
        document.body,
      )}
    </div>
  )
}

export default SponseredContent