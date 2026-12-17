import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import './AllAdvertisement.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const ADS_API = `${BASE_API}/advertisements`

const extractImages = (a) => {
  if (Array.isArray(a.images) && a.images.length) return a.images.filter(Boolean)
  if (a.image) return Array.isArray(a.image) ? a.image.filter(Boolean) : [a.image]
  return []
}

const normalizeAd = (a) => {
  const s = a.startDate || a.start || ''
  const e = a.endDate || a.end || ''
  const images = extractImages(a)
  return {
    ...a,
    images,
    image: images[0] || '',
    start: s.length === 10 ? `${s}T00:00` : s,
    end: e.length === 10 ? `${e}T23:59` : e,
  }
}

const STATUSES = ['Active', 'Inactive']
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// Only normal web links are allowed (blocks "javascript:" and other unsafe links)
const isWebLink = (value) => {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.')
  } catch {
    return false
  }
}

const formatViews = (n = 0) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n))

/* ---------- Helpers ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromKey = (k) => new Date(`${k}T00:00`)
const formatDate = (v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const formatTime = (v) => new Date(v).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Failed to read image'))
    reader.readAsDataURL(file)
  })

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
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />,
  check: <path d="m5 12 5 5 9-10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  link: <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />,
  send: <path d="M21 3 3 10l7 3 3 7zM10 13l11-10" />,
  upload: <path d="M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.500 4.500 0 0 1-1 9M12 21v-9M8.500 15.500 12 12l3.500 3.500" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
}

const Icon = ({ name, size = 18 }) => (
  <svg
    className="AllAdvertisement-icon"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {paths[name]}
  </svg>
)

/* ---------- Close popups on outside click / Escape ---------- */
const usePopup = () => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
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

/* ---------- Dropdown ---------- */
const Dropdown = ({ value, options, onChange, label, up = false, className = '' }) => {
  const [open, setOpen, ref] = usePopup()
  const current = options.find((o) => o.value === value)

  return (
    <div className={`AllAdvertisement-dropdown ${className} ${open ? 'AllAdvertisement-isOpen' : ''}`} ref={ref}>
      <button
        type="button"
        className="AllAdvertisement-control"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>{current?.label}</span>
        <span className="AllAdvertisement-chevron"><Icon name="chevron" /></span>
      </button>
      {open && (
        <ul className={`AllAdvertisement-pop AllAdvertisement-menu ${up ? 'AllAdvertisement-menuUp' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className="AllAdvertisement-option"
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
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

/* ---------- Calendar (single date or range) ---------- */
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
  if (start) {
    text = range && end !== start
      ? `${formatDate(fromKey(start))} – ${formatDate(fromKey(end))}`
      : formatDate(fromKey(start))
  }

  return (
    <div className={`AllAdvertisement-datepicker ${open ? 'AllAdvertisement-isOpen' : ''}`} ref={ref}>
      <button type="button" className="AllAdvertisement-control AllAdvertisement-dateControl" aria-expanded={open} onClick={toggle}>
        <Icon name="calendar" />
        <span>{text}</span>
      </button>
      {open && (
        <div className="AllAdvertisement-pop AllAdvertisement-calendar" role="dialog" aria-label="Choose date">
          {range && (
            <div className="AllAdvertisement-presets">
              <button type="button" onClick={() => preset(0)}>Today</button>
              <button type="button" onClick={() => preset(1, 0)}>Yesterday</button>
              <button type="button" onClick={() => preset(6)}>Last 7 days</button>
              <button type="button" onClick={() => preset(29)}>Last 30 days</button>
            </div>
          )}
          <div className="AllAdvertisement-calHead">
            <button type="button" className="AllAdvertisement-calNav" onClick={() => move(-1)} aria-label="Previous month"><Icon name="left" /></button>
            <div className="AllAdvertisement-calTitle">
              <select value={month} aria-label="Month" onChange={(e) => setView(new Date(year, Number(e.target.value), 1))}>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={year} aria-label="Year" onChange={(e) => setView(new Date(Number(e.target.value), month, 1))}>
                {Array.from({ length: 11 }, (_, i) => year - 5 + i).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button type="button" className="AllAdvertisement-calNav" onClick={() => move(1)} aria-label="Next month"><Icon name="right" /></button>
          </div>
          <div className="AllAdvertisement-calGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d} className="AllAdvertisement-weekday">{d}</span>)}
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
                  className={[
                    'AllAdvertisement-day',
                    d.getMonth() !== month && 'AllAdvertisement-dayMuted',
                    key === today && 'AllAdvertisement-dayToday',
                    between && 'AllAdvertisement-dayBetween',
                    selected && 'AllAdvertisement-daySelected',
                  ].filter(Boolean).join(' ')}
                  onMouseEnter={() => setHover(key)}
                  onClick={() => pick(key)}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          {!range && (
            <div className="AllAdvertisement-calFoot">
              <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnGhost" onClick={() => { onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnPrimary" disabled={Boolean(min) && today < min} onClick={() => pick(today)}>Today</button>
            </div>
          )}
          {range && (
            <div className="AllAdvertisement-calFoot">
              <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnGhost" onClick={() => { setDraft({ start: '', end: '' }); onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnPrimary" disabled={!draft.start} onClick={apply}>Apply</button>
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
    const onKey = (e) => {
      if (e.key === 'Escape') setClosing(true)
    }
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
    <div className={`AllAdvertisement-portal AllAdvertisement-overlay ${closing ? 'AllAdvertisement-isClosing' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="AllAdvertisement-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={boxRef}>
        <div className="AllAdvertisement-modalHead">
          <h3>{title}</h3>
          <button type="button" className="AllAdvertisement-modalClose" onClick={close} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="AllAdvertisement-modalBody">{children(close)}</div>
      </div>
    </div>,
    document.body,
  )
}

const Badge = ({ value }) => (
  <span className={`AllAdvertisement-badge AllAdvertisement-badge${value.replace(' ', '')}`}>
    {value === 'Active' && <Icon name="check" size={15} />}
    {value === 'Inactive' && <Icon name="close" size={14} />}
    {value}
  </span>
)

/* ---------- Multiple image upload (click or drag and drop) ---------- */
const MultiImageUpload = ({ values = [], error, onChange, onError }) => {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [loadingFiles, setLoadingFiles] = useState(false)

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return

    for (const file of files) {
      if (!IMAGE_TYPES.includes(file.type)) {
        return onError('Only JPG, PNG or WEBP images are allowed')
      }
      if (file.size > MAX_SIZE) {
        return onError(`"${file.name}" exceeds the 2MB limit`)
      }
    }

    setLoadingFiles(true)
    try {
      const results = await Promise.all(files.map(readFileAsDataUrl))
      onChange([...values, ...results])
    } catch {
      onError('Could not read one or more selected images')
    } finally {
      setLoadingFiles(false)
    }
  }

  const removeAt = (index) => {
    onChange(values.filter((_, i) => i !== index))
  }

  const clearAll = () => {
    onChange([])
  }

  return (
    <div className="AllAdvertisement-field AllAdvertisement-areaImage">
      <div className="AllAdvertisement-uploadTop">
        <span>Ad Images <b>*</b></span>
        {values.length > 0 && (
          <button type="button" className="AllAdvertisement-clearAllBtn" onClick={clearAll}>
            Clear all ({values.length})
          </button>
        )}
      </div>

      <div
        className={`AllAdvertisement-upload ${dragging ? 'AllAdvertisement-dragging' : ''} ${error ? 'AllAdvertisement-invalid' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        <button
          type="button"
          className="AllAdvertisement-uploadButton"
          disabled={loadingFiles}
          onClick={() => inputRef.current.click()}
          aria-label={values.length ? 'Add more images' : 'Upload images'}
        >
          <Icon name="upload" size={34} />
          <strong>
            {loadingFiles
              ? 'Processing images...'
              : values.length
                ? 'Click or drop to add more images'
                : 'Click or drop multiple images'}
          </strong>
          <small>Supports: JPG, PNG, WEBP (Max: 2MB each)</small>
        </button>

        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={IMAGE_TYPES.join(',')}
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {values.length > 0 && (
        <div className="AllAdvertisement-galleryPreview">
          {values.map((src, index) => (
            <div key={`${index}-${src.slice(0, 24)}`} className="AllAdvertisement-previewItem">
              <img src={src} alt={`Advertisement preview ${index + 1}`} />
              <button
                type="button"
                className="AllAdvertisement-removeItem"
                onClick={() => removeAt(index)}
                aria-label={`Remove image ${index + 1}`}
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <em>{error}</em>}
    </div>
  )
}

/* ---------- Add / Edit form ---------- */
const emptyForm = {
  title: '',
  link: '',
  images: [],
  startDate: '',
  endDate: '',
  status: 'Active',
}

const toForm = (ad) => ({
  ...ad,
  images: extractImages(ad),
  startDate: ad.start.slice(0, 10),
  endDate: ad.end.slice(0, 10),
})

const AdForm = ({ ad, onSave, onCancel }) => {
  const editing = Boolean(ad)
  const [form, setForm] = useState(() => (editing ? toForm(ad) : emptyForm))
  const [errors, setErrors] = useState({})

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '' }))
  }

  const setStartDate = (value) => {
    setForm((f) => ({
      ...f,
      startDate: value,
      endDate: f.endDate && f.endDate < value ? '' : f.endDate,
    }))
    setErrors((e) => ({ ...e, startDate: '' }))
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    const link = form.link.trim()

    if (!form.title.trim()) next.title = 'Title is required'
    if (!form.images.length) next.images = 'At least one image is required'
    if (!link) next.link = 'Link is required'
    else if (!isWebLink(link)) next.link = 'Enter a valid link starting with https://'
    if (!form.startDate) next.startDate = 'Select a start date'
    if (!form.endDate) next.endDate = 'Select an end date'

    setErrors(next)
    if (Object.keys(next).length) return

    const { startDate, endDate, ...rest } = form
    onSave({
      ...rest,
      title: form.title.trim(),
      link,
      images: form.images,
      image: form.images[0],
      start: `${startDate}T${ad?.start.slice(11) || '09:00'}`,
      end: `${endDate}T${ad?.end.slice(11) || '23:59'}`,
    })
    if (!editing) setForm(emptyForm)
  }

  const reset = () => {
    setForm(editing ? toForm(ad) : emptyForm)
    setErrors({})
  }

  const dateField = (key, label, placeholder, onChange, min) => (
    <div className={`AllAdvertisement-field AllAdvertisement-area-${key} ${errors[key] ? 'AllAdvertisement-hasError' : ''}`}>
      <span>{label} <b>*</b></span>
      <DatePicker start={form[key]} end={form[key]} min={min} placeholder={placeholder} onChange={onChange} />
      {errors[key] && <em>{errors[key]}</em>}
    </div>
  )

  return (
    <form className={`AllAdvertisement-form ${editing ? 'AllAdvertisement-formEdit' : ''}`} onSubmit={submit} noValidate>
      <label className="AllAdvertisement-field AllAdvertisement-area-title">
        <span>Advertisement Title <b>*</b></span>
        <span className={`AllAdvertisement-inputWrap ${errors.title ? 'AllAdvertisement-invalid' : ''}`}>
          <input
            value={form.title}
            maxLength="100"
            placeholder="Enter advertisement title..."
            onChange={(e) => set('title', e.target.value)}
          />
        </span>
        {errors.title && <em>{errors.title}</em>}
      </label>

      <label className="AllAdvertisement-field AllAdvertisement-area-link">
        <span>Advertisement Link <b>*</b></span>
        <span className={`AllAdvertisement-inputWrap ${errors.link ? 'AllAdvertisement-invalid' : ''}`}>
          <Icon name="link" />
          <input
            type="url"
            value={form.link}
            placeholder="Enter URL (https://...)"
            onChange={(e) => set('link', e.target.value)}
          />
        </span>
        {errors.link && <em>{errors.link}</em>}
      </label>

      <MultiImageUpload
        values={form.images}
        error={errors.images}
        onChange={(imgs) => set('images', imgs)}
        onError={(message) => setErrors((e) => ({ ...e, images: message }))}
      />

      {dateField('startDate', 'Start Date', 'Select start date', setStartDate)}
      {dateField('endDate', 'End Date', 'Select end date', (v) => set('endDate', v), form.startDate)}

      {editing && (
        <div className="AllAdvertisement-field AllAdvertisement-area-status">
          <span>Status</span>
          <Dropdown
            label="Status"
            value={form.status}
            onChange={(v) => set('status', v)}
            options={STATUSES.map((s) => ({ value: s, label: s }))}
          />
        </div>
      )}

      <div className="AllAdvertisement-formFoot">
        <button type="submit" className="AllAdvertisement-btn AllAdvertisement-btnPrimary">
          <Icon name={editing ? 'check' : 'send'} /> {editing ? 'Save Changes' : 'Add Advertisement'}
        </button>
        <button
          type="button"
          className="AllAdvertisement-btn AllAdvertisement-btnSoft"
          onClick={editing ? onCancel : reset}
        >
          <Icon name={editing ? 'close' : 'reset'} /> {editing ? 'Cancel' : 'Reset Form'}
        </button>
      </div>
    </form>
  )
}

/* ---------- Filter popup ---------- */
const emptyFilters = { status: 'all', start: '', end: '' }

const Filter = ({ filters, onApply }) => {
  const [open, setOpen, ref] = usePopup()
  const [draft, setDraft] = useState(filters)
  const count = [filters.status !== 'all', Boolean(filters.start)].filter(Boolean).length
  const apply = (value) => {
    onApply(value)
    setOpen(false)
  }

  return (
    <div className={`AllAdvertisement-filter ${open ? 'AllAdvertisement-isOpen' : ''}`} ref={ref}>
      <button
        type="button"
        className="AllAdvertisement-filterButton"
        aria-expanded={open}
        onClick={() => {
          setDraft(filters)
          setOpen(!open)
        }}
      >
        <Icon name="filter" /> Filter {count > 0 && <b>{count}</b>}
        <span className="AllAdvertisement-chevron"><Icon name="chevron" size={16} /></span>
      </button>
      {open && (
        <div className="AllAdvertisement-pop AllAdvertisement-filterPanel" role="dialog" aria-label="Filter advertisements">
          <div className="AllAdvertisement-field">
            <span>Status</span>
            <Dropdown
              label="Filter by status"
              value={draft.status}
              onChange={(status) => setDraft((d) => ({ ...d, status }))}
              options={[{ value: 'all', label: 'All Status' }, ...STATUSES.map((s) => ({ value: s, label: s }))]}
            />
          </div>
          <div className="AllAdvertisement-field">
            <span>Running between</span>
            <DatePicker
              range
              start={draft.start}
              end={draft.end}
              placeholder="Select Date Range"
              onChange={(start, end) => setDraft((d) => ({ ...d, start, end }))}
            />
          </div>
          <div className="AllAdvertisement-filterFoot">
            <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnSoft" onClick={() => apply(emptyFilters)}>Clear</button>
            <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnPrimary" onClick={() => apply(draft)}>Apply Filter</button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Main component ---------- */
const AllAdvertisement = () => {
  const navigate = useNavigate()
  const [ads, setAds] = useState([])
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState('default')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(5)
  const [modal, setModal] = useState(null) // { type, id }
  const [togglingId, setTogglingId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    fetch(ADS_API)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setAds(data.map(normalizeAd)))
      .catch(() => setToast({ text: 'Failed to load advertisements', key: Date.now() }))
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
    const list = ads.filter((a) => (
      (filters.status === 'all' || a.status === filters.status)
      && (!filters.start || (a.start.slice(0, 10) <= filters.end && a.end.slice(0, 10) >= filters.start))
      && (!q || `${a.title} ${a.link}`.toLowerCase().includes(q))
    ))
    if (sort !== 'default') {
      list.sort((a, b) => (sort === 'high' ? (b.views || 0) - (a.views || 0) : (a.views || 0) - (b.views || 0)))
    }
    return list
  }, [ads, search, filters, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const current = Math.min(page, totalPages)
  const first = (current - 1) * perPage
  const rows = filtered.slice(first, first + perPage)
  const active = ads.find((a) => (a.id || a._id) === modal?.id)

  const changeSort = (value) => {
    setSort(value)
    setPage(1)
  }

  const addAd = async (data) => {
    try {
      const res = await fetch(ADS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          link: data.link,
          images: data.images,
          image: data.images[0] || '',
          startDate: data.start,
          endDate: data.end,
          status: data.status || 'Active',
        }),
      })
      const created = await res.json()
      if (!res.ok) throw new Error(created.message || 'Failed to add advertisement')
      setAds((list) => [normalizeAd(created), ...list])
      setSearch('')
      setFilters(emptyFilters)
      setSort('default')
      setPage(1)
      notify('Advertisement added')
    } catch (err) {
      notify(err.message || 'Failed to add advertisement')
    }
  }

  const deleteAd = async (id) => {
    try {
      const res = await fetch(`${ADS_API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete advertisement')
      setAds((list) => list.filter((a) => (a.id || a._id) !== id))
      setModal(null)
      notify('Advertisement deleted')
    } catch {
      notify('Failed to delete advertisement')
    }
  }

  const toggleAdStatus = async (ad) => {
    const adId = ad.id || ad._id
    const nextStatus = ad.status === 'Active' ? 'Inactive' : 'Active'
    setTogglingId(adId)
    try {
      const res = await fetch(`${ADS_API}/${adId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const updated = await res.json()
      if (!res.ok) throw new Error(updated.message || 'Failed to update status')
      const normalized = normalizeAd(updated)
      const normId = normalized.id || normalized._id || adId
      setAds((list) => list.map((a) => ((a.id || a._id) === normId ? normalized : a)))
      notify(`${normalized.title} is now ${normalized.status}`)
    } catch (err) {
      notify(err.message || 'Failed to update status')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="AllAdvertisement">
      <section className="AllAdvertisement-card">
        <header className="AllAdvertisement-header">
          <h2><span className="AllAdvertisement-headIcon"><Icon name="plus" /></span> Add Advertisement</h2>
        </header>
        <AdForm onSave={addAd} />
      </section>

      <section className="AllAdvertisement-card">
        <header className="AllAdvertisement-header">
          <h2><Icon name="list" size={22} /> All Advertisements</h2>
          <div className="AllAdvertisement-tools">
            <label className="AllAdvertisement-search">
              <Icon name="search" />
              <input
                type="search"
                value={search}
                placeholder="Search advertisements..."
                aria-label="Search advertisements"
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </label>
            <Filter filters={filters} onApply={(f) => { setFilters(f); setPage(1) }} />
          </div>
        </header>

        <div className="AllAdvertisement-sortBar">
          <Dropdown
            label="Sort by views"
            value={sort}
            onChange={changeSort}
            options={[
              { value: 'default', label: 'Sort: Default' },
              { value: 'high', label: 'Views: High to low' },
              { value: 'low', label: 'Views: Low to high' },
            ]}
          />
        </div>

        <table className="AllAdvertisement-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Images</th>
              <th>Title</th>
              <th>Link</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th aria-sort={sort === 'high' ? 'descending' : sort === 'low' ? 'ascending' : 'none'}>
                <button
                  type="button"
                  className={`AllAdvertisement-sort AllAdvertisement-sort-${sort}`}
                  onClick={() => changeSort(sort === 'high' ? 'low' : 'high')}
                >
                  Views <Icon name="chevron" size={14} />
                </button>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a, i) => {
              const adId = a.id || a._id
              const imgs = extractImages(a)
              return (
                <tr key={adId}>
                  <td className="AllAdvertisement-cellNum">{first + i + 1}</td>
                  <td className="AllAdvertisement-cellThumb">
                    <div className="AllAdvertisement-thumbGroup">
                      {imgs.slice(0, 3).map((src, idx) => (
                        <img key={idx} className="AllAdvertisement-thumb" src={src} alt="" />
                      ))}
                      {imgs.length > 3 && (
                        <span className="AllAdvertisement-moreCount">+{imgs.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="AllAdvertisement-cellTitle"><p>{a.title}</p></td>
                  <td data-label="Link">
                    <a className="AllAdvertisement-link" href={a.link} target="_blank" rel="noopener noreferrer" title={a.link}>
                      <Icon name="external" size={16} /><span>{a.link}</span>
                    </a>
                  </td>
                  <td data-label="Start Date">
                    <div className="AllAdvertisement-date">{formatDate(a.start)}<span>{formatTime(a.start)}</span></div>
                  </td>
                  <td data-label="End Date">
                    <div className="AllAdvertisement-date">{formatDate(a.end)}<span>{formatTime(a.end)}</span></div>
                  </td>
                  <td data-label="Status">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={a.status === 'Active'}
                      aria-label={`Toggle ${a.title} status`}
                      disabled={togglingId === adId}
                      className={`AllAdvertisement-toggle AllAdvertisement-toggle${a.status}`}
                      onClick={() => toggleAdStatus(a)}
                    >
                      <span className="AllAdvertisement-toggleTrack" aria-hidden="true">
                        <span className="AllAdvertisement-toggleThumb" />
                      </span>
                      <span>{a.status}</span>
                    </button>
                  </td>
                  <td data-label="Views"><strong>{formatViews(a.views || 0)}</strong></td>
                  <td className="AllAdvertisement-cellActions">
                    <div className="AllAdvertisement-actions">
                      <button
                        type="button"
                        className="AllAdvertisement-action AllAdvertisement-actionView"
                        title="View"
                        aria-label={`View ${a.title}`}
                        onClick={() => setModal({ type: 'view', id: adId })}
                      >
                        <Icon name="eye" />
                      </button>
                      <button
                        type="button"
                        className="AllAdvertisement-action AllAdvertisement-actionEdit"
                        title="Edit"
                        aria-label={`Edit ${a.title}`}
                        onClick={() => navigate(`/advertisements/add?edit=${adId}`, { state: { ad: a } })}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        type="button"
                        className="AllAdvertisement-action AllAdvertisement-actionDelete"
                        title="Delete"
                        aria-label={`Delete ${a.title}`}
                        onClick={() => setModal({ type: 'delete', id: adId })}
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {rows.length === 0 && (
          <div className="AllAdvertisement-empty">No advertisements found. Try another search or filter.</div>
        )}

        <footer className="AllAdvertisement-footer">
          <span>Showing {filtered.length ? first + 1 : 0} to {first + rows.length} of {filtered.length} advertisements</span>
          <div className="AllAdvertisement-footerRight">
            <nav className="AllAdvertisement-pagination" aria-label="Pagination">
              <button type="button" className="AllAdvertisement-page" aria-label="First page" disabled={current === 1} onClick={() => setPage(1)}><Icon name="first" /></button>
              <button type="button" className="AllAdvertisement-page" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><Icon name="left" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  type="button"
                  key={p}
                  className={`AllAdvertisement-page ${p === current ? 'AllAdvertisement-pageActive' : ''}`}
                  aria-current={p === current ? 'page' : undefined}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button type="button" className="AllAdvertisement-page" aria-label="Next page" disabled={current === totalPages} onClick={() => setPage(current + 1)}><Icon name="right" /></button>
              <button type="button" className="AllAdvertisement-page" aria-label="Last page" disabled={current === totalPages} onClick={() => setPage(totalPages)}><Icon name="last" /></button>
            </nav>
            <Dropdown
              up
              className="AllAdvertisement-perPage"
              label="Advertisements per page"
              value={perPage}
              onChange={(n) => {
                setPerPage(n)
                setPage(1)
              }}
              options={[5, 10, 20, 50].map((n) => ({ value: n, label: `${n} / page` }))}
            />
          </div>
        </footer>
      </section>

      {modal?.type === 'view' && active && (
        <Modal title="Advertisement Details" onClose={closeModal}>
          {(close) => {
            const imgs = extractImages(active)
            return (
              <div className="AllAdvertisement-details">
                <div className="AllAdvertisement-modalGallery">
                  {imgs.map((src, idx) => (
                    <img key={idx} className="AllAdvertisement-cover" src={src} alt={`${active.title} ${idx + 1}`} />
                  ))}
                </div>
                <h4>{active.title}</h4>
                <div className="AllAdvertisement-meta">
                  <Badge value={active.status} />
                  <span>{imgs.length} {imgs.length === 1 ? 'image' : 'images'}</span>
                </div>
                <dl>
                  <dt>Start</dt><dd>{formatDate(active.start)}, {formatTime(active.start)}</dd>
                  <dt>End</dt><dd>{formatDate(active.end)}, {formatTime(active.end)}</dd>
                  <dt>Views</dt><dd>{(active.views || 0).toLocaleString('en-IN')}</dd>
                </dl>
                <a className="AllAdvertisement-link" href={active.link} target="_blank" rel="noopener noreferrer">
                  <Icon name="external" size={16} /><span>{active.link}</span>
                </a>
                <div className="AllAdvertisement-modalFoot">
                  <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnPrimary" onClick={close}>Done</button>
                </div>
              </div>
            )
          }}
        </Modal>
      )}

      {modal?.type === 'delete' && active && (
        <Modal title="Delete Advertisement" onClose={closeModal}>
          {(close) => (
            <div className="AllAdvertisement-details">
              <p>Delete <strong>{active.title}</strong>? This cannot be undone.</p>
              <div className="AllAdvertisement-modalFoot">
                <button type="button" className="AllAdvertisement-btn AllAdvertisement-btnSoft" onClick={close}>Cancel</button>
                <button
                  type="button"
                  className="AllAdvertisement-btn AllAdvertisement-btnPrimary"
                  onClick={() => deleteAd(active.id || active._id)}
                >
                  <Icon name="trash" /> Delete
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast && createPortal(
        <div key={toast.key} className="AllAdvertisement-portal AllAdvertisement-toast" role="status">
          <Icon name="check" /> {toast.text}
        </div>,
        document.body,
      )}
    </div>
  )
}

export default AllAdvertisement