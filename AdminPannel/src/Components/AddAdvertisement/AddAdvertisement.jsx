import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import './AddAdvertisement.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const ADS_API = `${BASE_API}/advertisements`

const LIVE_OPTIONS = [
  { value: true, label: 'Live' },
  { value: false, label: 'Offline' },
]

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

/* ---------- Helpers ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromKey = (k) => new Date(`${k}T00:00`)
const formatDate = (v) =>
  new Date(v).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

/* ---------- Icons ---------- */
const paths = {
  chevron: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  calendar: <path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5" />,
  reset: <path d="M20 11a8 8 0 0 0-14.5-4L3 10M3 4v6h6M4 13a8 8 0 0 0 14.500 4L21 14M21 20v-6h-6" />,
  check: <path d="m5 12 5 5 9-10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  link: <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />,
  send: <path d="M21 3 3 10l7 3 3 7zM10 13l11-10" />,
  upload: <path d="M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.500 4.500 0 0 1-1 9M12 21v-9M8.500 15.500 12 12l3.500 3.500" />,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.500.8 1 .9 1.500h5.200c.1-.5.400-1 .9-1.500A6 6 0 0 0 12 3z" />,
}

const Icon = ({ name, size = 18 }) => (
  <svg
    className="AddAdvertisement-icon"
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
    <div className={`AddAdvertisement-dropdown ${className} ${open ? 'AddAdvertisement-isOpen' : ''}`} ref={ref}>
      <button
        type="button"
        className="AddAdvertisement-control"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="AddAdvertisement-value">
          {current?.label}
        </span>
        <span className="AddAdvertisement-chevron"><Icon name="chevron" /></span>
      </button>
      {open && (
        <ul className={`AddAdvertisement-pop AddAdvertisement-menu ${up ? 'AddAdvertisement-menuUp' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={String(o.value)}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className="AddAdvertisement-option"
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span className="AddAdvertisement-value">{o.label}</span>
                {o.value === value && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---------- Live Toggle Control ---------- */
const LiveToggle = ({ isLive, onChange }) => (
  <div className="AddAdvertisement-liveBox">
    <button
      type="button"
      role="switch"
      aria-checked={isLive}
      aria-label="Toggle advertisement Live status"
      className={`AddAdvertisement-liveSwitch ${isLive ? 'is-live' : 'is-offline'}`}
      onClick={() => onChange(!isLive)}
    >
      <span className="AddAdvertisement-liveThumb" />
    </button>
    <span className={`AddAdvertisement-liveBadge ${isLive ? 'is-live' : 'is-offline'}`}>
      <span className="AddAdvertisement-liveDot" aria-hidden="true" />
      {isLive ? 'Live' : 'Offline'}
    </span>
  </div>
)

/* ---------- Calendar (single date) ---------- */
const DatePicker = ({ start, onChange, placeholder, min = '' }) => {
  const [open, setOpen, ref] = usePopup()
  const [view, setView] = useState(new Date())
  const today = toKey(new Date())

  const toggle = () => {
    if (!open) {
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
    onChange(key)
    setOpen(false)
  }

  const text = start ? formatDate(fromKey(start)) : placeholder

  return (
    <div className={`AddAdvertisement-datepicker ${open ? 'AddAdvertisement-isOpen' : ''}`} ref={ref}>
      <button
        type="button"
        className="AddAdvertisement-control AddAdvertisement-dateControl"
        aria-expanded={open}
        onClick={toggle}
      >
        <Icon name="calendar" />
        <span>{text}</span>
      </button>
      {open && (
        <div className="AddAdvertisement-pop AddAdvertisement-calendar" role="dialog" aria-label="Choose date">
          <div className="AddAdvertisement-calHead">
            <button type="button" className="AddAdvertisement-calNav" onClick={() => move(-1)} aria-label="Previous month">
              <Icon name="left" />
            </button>
            <div className="AddAdvertisement-calTitle">
              <select value={month} aria-label="Month" onChange={(e) => setView(new Date(year, Number(e.target.value), 1))}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
              <select value={year} aria-label="Year" onChange={(e) => setView(new Date(Number(e.target.value), month, 1))}>
                {Array.from({ length: 11 }, (_, i) => year - 5 + i).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <button type="button" className="AddAdvertisement-calNav" onClick={() => move(1)} aria-label="Next month">
              <Icon name="right" />
            </button>
          </div>
          <div className="AddAdvertisement-calGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} className="AddAdvertisement-weekday">{d}</span>
            ))}
            {days.map((d) => {
              const key = toKey(d)
              const selected = key === start
              return (
                <button
                  type="button"
                  key={key}
                  disabled={Boolean(min) && key < min}
                  aria-label={formatDate(d)}
                  aria-pressed={selected}
                  className={[
                    'AddAdvertisement-day',
                    d.getMonth() !== month && 'AddAdvertisement-dayMuted',
                    key === today && 'AddAdvertisement-dayToday',
                    selected && 'AddAdvertisement-daySelected',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => pick(key)}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          <div className="AddAdvertisement-calFoot">
            <button
              type="button"
              className="AddAdvertisement-btn AddAdvertisement-btnGhost"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className="AddAdvertisement-btn AddAdvertisement-btnPrimary"
              disabled={Boolean(min) && today < min}
              onClick={() => pick(today)}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Multiple Image Upload (click or drag and drop) ---------- */
const MultiImageUpload = ({ items, error, onAddFiles, onRemoveAt, onClearAll, onError }) => {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const processFiles = (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return

    const validEntries = []
    for (const file of files) {
      if (!IMAGE_TYPES.includes(file.type)) {
        onError('Only JPG, PNG, or WEBP images are allowed')
        continue
      }
      if (file.size > MAX_SIZE) {
        onError(`"${file.name}" exceeds the 2MB limit`)
        continue
      }
      validEntries.push(file)
    }

    if (!validEntries.length) return

    Promise.all(
      validEntries.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader()
            reader.onload = () =>
              resolve({
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                preview: reader.result,
                file,
                name: file.name,
              })
            reader.readAsDataURL(file)
          }),
      ),
    ).then((loaded) => {
      onAddFiles(loaded)
    })
  }

  return (
    <div className="AddAdvertisement-field AddAdvertisement-areaImage">
      <div className="AddAdvertisement-labelRow">
        <span>Ad Images (Multiple) <b>*</b></span>
        {items.length > 0 && (
          <button
            type="button"
            className="AddAdvertisement-clearAllBtn"
            onClick={onClearAll}
          >
            Clear all ({items.length})
          </button>
        )}
      </div>

      <div
        className={`AddAdvertisement-upload ${dragging ? 'AddAdvertisement-dragging' : ''} ${
          error ? 'AddAdvertisement-invalid' : ''
        }`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          processFiles(e.dataTransfer.files)
        }}
      >
        <button
          type="button"
          className="AddAdvertisement-uploadButton"
          onClick={() => inputRef.current?.click()}
          aria-label="Upload advertisement images"
        >
          <Icon name="upload" size={34} />
          <strong>Click or drag & drop multiple images</strong>
          <small>Supports: JPG, PNG, WEBP (Max 2MB per image)</small>
        </button>

        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={IMAGE_TYPES.join(',')}
          onChange={(e) => {
            processFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {items.length > 0 && (
        <div className="AddAdvertisement-galleryGrid">
          {items.map((img, idx) => (
            <div key={img.id} className="AddAdvertisement-galleryItem">
              <img src={img.preview} alt={img.name || `Ad image ${idx + 1}`} />
              <button
                type="button"
                className="AddAdvertisement-removeImage"
                onClick={() => onRemoveAt(idx)}
                aria-label={`Remove image ${idx + 1}`}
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

/* ---------- Main Component ---------- */
const emptyForm = {
  title: '',
  link: '',
  images: [], // [{ id, preview, file, name }]
  startDate: '',
  endDate: '',
  isLive: true,
}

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
      const existingImgs = Array.isArray(ad.images)
        ? ad.images.map((src, index) => ({
            id: `existing-${index}`,
            preview: typeof src === 'string' ? src : src.url || src.preview || '',
            file: null,
            name: `Image ${index + 1}`,
          })).filter((x) => x.preview)
        : ad.image
          ? [{ id: 'existing-0', preview: ad.image, file: null, name: 'Image 1' }]
          : []

      setForm({
        title: ad.title || '',
        link: ad.link || '',
        images: existingImgs,
        startDate: (ad.startDate || ad.start || '').slice(0, 10),
        endDate: (ad.endDate || ad.end || '').slice(0, 10),
        isLive: typeof ad.isLive === 'boolean' ? ad.isLive : ad.status !== 'Inactive',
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
    setForm((f) => ({
      ...f,
      startDate: value,
      endDate: f.endDate && f.endDate < value ? '' : f.endDate,
    }))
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
    if (!isEditing && form.images.length === 0) next.image = 'At least one image is required'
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
      body.append('link', link)
      body.append('startDate', form.startDate)
      body.append('endDate', form.endDate)
      body.append('isLive', String(form.isLive))
      body.append('status', form.isLive ? 'Active' : 'Inactive')

      form.images.forEach((item) => {
        if (item.file) {
          body.append('images', item.file)
        } else if (item.preview) {
          body.append('existingImages', item.preview)
        }
      })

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
      <DatePicker start={form[key]} min={min} placeholder={placeholder} onChange={onChange} />
      {errors[key] && <em>{errors[key]}</em>}
    </div>
  )

  return (
    <div className="AddAdvertisement">
      <section className="AddAdvertisement-card">
        <header className="AddAdvertisement-header">
          <h2>
            <span className="AddAdvertisement-headIcon">
              <Icon name={isEditing ? 'edit' : 'plus'} />
            </span>
            {isEditing ? 'Edit Advertisement' : 'Advertisement Details'}
          </h2>
          <LiveToggle
            isLive={form.isLive}
            onChange={(val) => set('isLive', val)}
          />
        </header>

        <form className="AddAdvertisement-form" onSubmit={submit} noValidate>
          <div className="AddAdvertisement-column">
            <label className="AddAdvertisement-field">
              <span>Advertisement Title <b>*</b></span>
              <span className={`AddAdvertisement-inputWrap ${errors.title ? 'AddAdvertisement-invalid' : ''}`}>
                <input
                  value={form.title}
                  maxLength="100"
                  placeholder="Enter advertisement title..."
                  onChange={(e) => set('title', e.target.value)}
                />
              </span>
              {errors.title && <em>{errors.title}</em>}
            </label>

            <label className="AddAdvertisement-field">
              <span>Advertisement Link / URL <b>*</b></span>
              <span className={`AddAdvertisement-inputWrap ${errors.link ? 'AddAdvertisement-invalid' : ''}`}>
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

            <div className="AddAdvertisement-field">
              <span>Live Status</span>
              <Dropdown
                label="Live Status"
                value={form.isLive}
                options={LIVE_OPTIONS}
                onChange={(v) => set('isLive', v)}
              />
            </div>

            <div className="AddAdvertisement-dates">
              {dateField('startDate', 'Start Date', 'Select start date', setStartDate, isEditing ? '' : today)}
              {dateField('endDate', 'End Date', 'Select end date', (v) => set('endDate', v), form.startDate || (isEditing ? '' : today))}
            </div>
          </div>

          <div className="AddAdvertisement-column">
            <MultiImageUpload
              items={form.images}
              error={errors.image}
              onAddFiles={(loaded) => {
                setForm((f) => ({ ...f, images: [...f.images, ...loaded] }))
                setErrors((e) => ({ ...e, image: '', submit: '' }))
              }}
              onRemoveAt={(idx) => {
                setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))
              }}
              onClearAll={() => {
                setForm((f) => ({ ...f, images: [] }))
              }}
              onError={(message) => setErrors((e) => ({ ...e, image: message }))}
            />
          </div>

          <div className="AddAdvertisement-formFoot">
            {errors.submit && (
              <p className="AddAdvertisement-submitError" role="alert">
                {errors.submit}
              </p>
            )}
            <button
              type="submit"
              className="AddAdvertisement-btn AddAdvertisement-btnPrimary"
              disabled={saving}
            >
              <Icon name="send" />{' '}
              {saving ? (isEditing ? 'Saving...' : 'Adding...') : isEditing ? 'Save Changes' : 'Add Advertisement'}
            </button>
            <button
              type="button"
              className="AddAdvertisement-btn AddAdvertisement-btnSoft"
              disabled={saving}
              onClick={reset}
            >
              <Icon name="reset" /> Reset Form
            </button>
          </div>
        </form>

        <aside className="AddAdvertisement-tips">
          <h3><Icon name="bulb" size={22} /> Tips:</h3>
          <ul>
            <li>Upload multiple clean banners in JPG, PNG, or WEBP format</li>
            <li>Set Live to ON when ready for immediate display</li>
          </ul>
        </aside>
      </section>

      {toast &&
        createPortal(
          <div key={toast.key} className="AddAdvertisement-portal AddAdvertisement-toast" role="status">
            <Icon name="check" /> {toast.text}
          </div>,
          document.body,
        )}
    </div>
  )
}

export default AddAdvertisement