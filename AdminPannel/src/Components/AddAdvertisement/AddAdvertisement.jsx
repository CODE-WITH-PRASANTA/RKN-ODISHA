import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import './AddAdvertisement.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const ADS_API = `${BASE_API}/advertisements`

const PLACEMENTS = [
  { value: 'Home Page', label: 'Home Page', icon: 'home' },
  { value: 'Sidebar', label: 'Sidebar', icon: 'sidebar' },
  { value: 'Gallery', label: 'Gallery', icon: 'gallery' },
  { value: 'Others', label: 'Others', icon: 'others' },
]
const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
]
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
  sidebar: <path d="M4 4h16v16H4zM15 4v16" />,
  gallery: <path d="M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M8.500 8h.01" />,
  others: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.500.8 1 .9 1.500h5.200c.1-.5.400-1 .9-1.500A6 6 0 0 0 12 3z" />,
  play: <path d="M8 5v14l11-7z" />,
}

const Icon = ({ name, size = 18 }) => (
  <svg className="AddAdvertisement-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    <div className={`AddAdvertisement-dropdown ${className} ${open ? 'AddAdvertisement-isOpen' : ''}`} ref={ref}>
      <button type="button" className="AddAdvertisement-control" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="AddAdvertisement-value">
          {current?.icon && <Icon name={current.icon} />}
          {current?.label}
        </span>
        <span className="AddAdvertisement-chevron"><Icon name="chevron" /></span>
      </button>
      {open && (
        <ul className={`AddAdvertisement-pop AddAdvertisement-menu ${up ? 'AddAdvertisement-menuUp' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button type="button" role="option" aria-selected={o.value === value} className="AddAdvertisement-option" onClick={() => { onChange(o.value); setOpen(false) }}>
                <span className="AddAdvertisement-value">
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
    <div className={`AddAdvertisement-datepicker ${open ? 'AddAdvertisement-isOpen' : ''}`} ref={ref}>
      <button type="button" className="AddAdvertisement-control AddAdvertisement-dateControl" aria-expanded={open} onClick={toggle}>
        <Icon name="calendar" />
        <span>{text}</span>
      </button>
      {open && (
        <div className="AddAdvertisement-pop AddAdvertisement-calendar" role="dialog" aria-label="Choose date">
          {range && (
            <div className="AddAdvertisement-presets">
              <button type="button" onClick={() => preset(0)}>Today</button>
              <button type="button" onClick={() => preset(1, 0)}>Yesterday</button>
              <button type="button" onClick={() => preset(6)}>Last 7 days</button>
              <button type="button" onClick={() => preset(29)}>Last 30 days</button>
            </div>
          )}
          <div className="AddAdvertisement-calHead">
            <button type="button" className="AddAdvertisement-calNav" onClick={() => move(-1)} aria-label="Previous month"><Icon name="left" /></button>
            <div className="AddAdvertisement-calTitle">
              <select value={month} aria-label="Month" onChange={(e) => setView(new Date(year, Number(e.target.value), 1))}>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={year} aria-label="Year" onChange={(e) => setView(new Date(Number(e.target.value), month, 1))}>
                {Array.from({ length: 11 }, (_, i) => year - 5 + i).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button type="button" className="AddAdvertisement-calNav" onClick={() => move(1)} aria-label="Next month"><Icon name="right" /></button>
          </div>
          <div className="AddAdvertisement-calGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d} className="AddAdvertisement-weekday">{d}</span>)}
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
                  className={['AddAdvertisement-day', d.getMonth() !== month && 'AddAdvertisement-dayMuted', key === today && 'AddAdvertisement-dayToday', between && 'AddAdvertisement-dayBetween', selected && 'AddAdvertisement-daySelected'].filter(Boolean).join(' ')}
                  onMouseEnter={() => setHover(key)}
                  onClick={() => pick(key)}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          {!range && (
            <div className="AddAdvertisement-calFoot">
              <button type="button" className="AddAdvertisement-btn AddAdvertisement-btnGhost" onClick={() => { onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="AddAdvertisement-btn AddAdvertisement-btnPrimary" disabled={Boolean(min) && today < min} onClick={() => pick(today)}>Today</button>
            </div>
          )}
          {range && (
            <div className="AddAdvertisement-calFoot">
              <button type="button" className="AddAdvertisement-btn AddAdvertisement-btnGhost" onClick={() => { setDraft({ start: '', end: '' }); onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="AddAdvertisement-btn AddAdvertisement-btnPrimary" disabled={!draft.start} onClick={apply}>Apply</button>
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
    <div className={`AddAdvertisement-portal AddAdvertisement-overlay ${closing ? 'AddAdvertisement-isClosing' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="AddAdvertisement-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={boxRef}>
        <div className="AddAdvertisement-modalHead">
          <h3>{title}</h3>
          <button type="button" className="AddAdvertisement-modalClose" onClick={close} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="AddAdvertisement-modalBody">{children(close)}</div>
      </div>
    </div>,
    document.body,
  )
}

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
    <div className="AddAdvertisement-field AddAdvertisement-areaImage">
      <span>Ad Image <b>*</b></span>
      <div
        className={`AddAdvertisement-upload ${dragging ? 'AddAdvertisement-dragging' : ''} ${error ? 'AddAdvertisement-invalid' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); read(e.dataTransfer.files[0]) }}
      >
        <button type="button" className="AddAdvertisement-uploadButton" onClick={() => inputRef.current.click()} aria-label={value ? 'Change image' : 'Upload image'}>
          {value ? <img src={value} alt="Selected advertisement" /> : (
            <>
              <Icon name="upload" size={38} />
              <strong>Click to upload image</strong>
              <small>Supports: JPG, PNG, WEBP (Max: 2MB)</small>
            </>
          )}
        </button>
        {value && (
          <button type="button" className="AddAdvertisement-removeImage" onClick={() => onChange('', null)} aria-label="Remove image">
            <Icon name="close" size={16} />
          </button>
        )}
        <input ref={inputRef} type="file" hidden accept={IMAGE_TYPES.join(',')} onChange={(e) => { read(e.target.files[0]); e.target.value = '' }} />
      </div>
      {error && <em>{error}</em>}
    </div>
  )
}

/* ---------- Main component ---------- */
const emptyForm = { title: '', placement: 'Home Page', link: '', image: '', imageFile: null, startDate: '', endDate: '', status: 'Active' }

// onAdd (optional) receives the new advertisement. It can return a promise, for example an API call.
const AddAdvertisement = ({ onAdd }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit') || location.state?.ad?.id || ''
  const isEditing = Boolean(editId)

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const today = toKey(new Date())

  useEffect(() => {
    if (!editId) return
    const applyAd = (ad) => {
      if (!ad) return
      setForm({
        title: ad.title || '',
        placement: ad.placement || 'Home Page',
        link: ad.link || '',
        image: ad.image || '',
        imageFile: null,
        startDate: (ad.startDate || ad.start || '').slice(0, 10),
        endDate: (ad.endDate || ad.end || '').slice(0, 10),
        status: ad.status === 'Inactive' ? 'Inactive' : 'Active',
      })
    }

    const fromState = location.state?.ad
    if (fromState && String(fromState.id) === String(editId)) {
      applyAd(fromState)
      return
    }

    fetch(`${ADS_API}/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(applyAd)
      .catch(() => {})
  }, [editId, location.state])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '', submit: '' }))
  }

  const setStartDate = (value) => {
    // An end date before the new start date is cleared
    setForm((f) => ({ ...f, startDate: value, endDate: f.endDate && f.endDate < value ? '' : f.endDate }))
    setErrors((e) => ({ ...e, startDate: '', submit: '' }))
  }

  const reset = () => {
    setForm(emptyForm)
    setErrors({})
    setToast({ text: 'Form reset', key: Date.now() })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (saving) return
    const next = {}
    const title = form.title.trim()
    const link = form.link.trim()
    if (!title) next.title = 'Title is required'
    if (!isEditing && !form.image && !form.imageFile) next.image = 'Image is required'
    if (!link) next.link = 'Link is required'
    else if (!isWebLink(link)) next.link = 'Enter a valid link starting with https://'
    if (!form.startDate) next.startDate = 'Select a start date'
    if (!form.endDate) next.endDate = 'Select an end date'
    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    try {
      const body = new FormData()
      body.append('title', title)
      body.append('placement', form.placement)
      body.append('link', link)
      body.append('startDate', form.startDate)
      body.append('endDate', form.endDate)
      body.append('status', form.status || 'Active')
      if (form.imageFile) body.append('image', form.imageFile)
      else if (isEditing && !form.image) body.append('image', '')

      const url = isEditing ? `${ADS_API}/${editId}` : ADS_API
      const method = isEditing ? 'PUT' : 'POST'
      const res = await fetch(url, { method, body })
      const saved = await res.json()
      if (!res.ok) throw new Error(saved.message || 'Could not save the advertisement.')

      await onAdd?.(saved)
      setForm(emptyForm)
      navigate('/advertisements')
    } catch (err) {
      setErrors({ submit: err.message || 'Could not save the advertisement. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const dateField = (key, label, placeholder, onChange, min) => (
    <div className={`AddAdvertisement-field ${errors[key] ? 'AddAdvertisement-hasError' : ''} AddAdvertisement-${key}`}>
      <span>{label} <b>*</b></span>
      <DatePicker start={form[key]} end={form[key]} min={min} placeholder={placeholder} onChange={onChange} />
      {errors[key] && <em>{errors[key]}</em>}
    </div>
  )

  return (
    <div className="AddAdvertisement">
      <section className="AddAdvertisement-card">
        <header className="AddAdvertisement-header">
          <h2><span className="AddAdvertisement-headIcon"><Icon name={isEditing ? 'edit' : 'plus'} /></span> {isEditing ? 'Edit Advertisement' : 'Advertisement Details'}</h2>
        </header>

        <form className="AddAdvertisement-form" onSubmit={submit} noValidate>
          <div className="AddAdvertisement-column">
            <label className="AddAdvertisement-field">
              <span>Advertisement Title <b>*</b></span>
              <span className={`AddAdvertisement-inputWrap ${errors.title ? 'AddAdvertisement-invalid' : ''}`}>
                <input value={form.title} maxLength="100" placeholder="Enter advertisement title..." onChange={(e) => set('title', e.target.value)} />
              </span>
              {errors.title && <em>{errors.title}</em>}
            </label>

            <div className="AddAdvertisement-field">
              <span>Ad Placement <b>*</b></span>
              <Dropdown label="Ad Placement" value={form.placement} options={PLACEMENTS} onChange={(v) => set('placement', v)} />
            </div>

            <label className="AddAdvertisement-field">
              <span>Advertisement Link / URL <b>*</b></span>
              <span className={`AddAdvertisement-inputWrap ${errors.link ? 'AddAdvertisement-invalid' : ''}`}>
                <Icon name="link" />
                <input type="url" value={form.link} placeholder="Enter URL (https://...)" onChange={(e) => set('link', e.target.value)} />
              </span>
              {errors.link && <em>{errors.link}</em>}
            </label>

            {isEditing && (
              <div className="AddAdvertisement-field">
                <span>Status</span>
                <Dropdown label="Status" value={form.status} options={STATUS_OPTIONS} onChange={(v) => set('status', v)} />
              </div>
            )}
          </div>

          <div className="AddAdvertisement-column">
            <ImageUpload
              value={form.image}
              error={errors.image}
              onChange={(v, file) => {
                setForm((f) => ({ ...f, image: v, imageFile: file || null }))
                setErrors((e) => ({ ...e, image: '', submit: '' }))
              }}
              onError={(message) => setErrors((e) => ({ ...e, image: message }))}
            />
            <div className="AddAdvertisement-dates">
              {dateField('startDate', 'Start Date', 'Select start date', setStartDate, isEditing ? '' : today)}
              {dateField('endDate', 'End Date', 'Select end date', (v) => set('endDate', v), form.startDate || (isEditing ? '' : today))}
            </div>
          </div>

          <div className="AddAdvertisement-formFoot">
            {errors.submit && <p className="AddAdvertisement-submitError" role="alert">{errors.submit}</p>}
            <button type="submit" className="AddAdvertisement-btn AddAdvertisement-btnPrimary" disabled={saving}>
              <Icon name="send" /> {saving ? (isEditing ? 'Saving...' : 'Adding...') : isEditing ? 'Save Changes' : 'Add Advertisement'}
            </button>
            <button type="button" className="AddAdvertisement-btn AddAdvertisement-btnSoft" disabled={saving} onClick={reset}>
              <Icon name="reset" /> Reset Form
            </button>
          </div>
        </form>

        <aside className="AddAdvertisement-tips">
          <h3><Icon name="bulb" size={24} /> Tips:</h3>
          <ul>
            <li>Choose relevant placement for better visibility</li>
            <li>Use high-quality images for best results</li>
          </ul>
        </aside>
      </section>

      {toast && createPortal(
        <div key={toast.key} className="AddAdvertisement-portal AddAdvertisement-toast" role="status"><Icon name="check" /> {toast.text}</div>,
        document.body,
      )}
    </div>
  )
}

export default AddAdvertisement