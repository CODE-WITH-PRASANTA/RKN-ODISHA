import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './Commets.css'

/* ---------- Data (replace with your API data) ---------- */
// Add a photo URL in "avatar" to show a real picture. Initials are shown otherwise.
const initialComments = [
  { id: 1, user: 'Rohit Kumar', avatar: '', text: 'Great news! Very informative article about Odisha...', on: 'News', date: '2026-12-13T11:45', status: 'Approved', replies: [] },
  { id: 2, user: 'Priya Sharma', avatar: '', text: 'Excellent content and well written...', on: 'Education', date: '2026-12-13T10:30', status: 'Approved', replies: [] },
  { id: 3, user: 'Amit Das', avatar: '', text: 'Very useful information for everyone...', on: 'Sports', date: '2026-12-13T09:15', status: 'Pending', replies: [] },
  { id: 4, user: 'Sneha Patel', avatar: '', text: 'Keep up the good work!...', on: 'Culture', date: '2026-12-12T20:20', status: 'Approved', replies: [] },
  { id: 5, user: 'Deepak Mishra', avatar: '', text: 'Nice article. Thanks for sharing...', on: 'Health', date: '2026-12-12T18:10', status: 'Spam', replies: [] },
]

const STATUSES = ['Approved', 'Pending', 'Spam']
const CATEGORIES = ['News', 'Education', 'Sports', 'Culture', 'Health']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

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
}

const Icon = ({ name, size = 18 }) => (
  <svg className="Commets-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    <div className={`Commets-dropdown ${className} ${open ? 'Commets-isOpen' : ''}`} ref={ref}>
      <button type="button" className="Commets-control" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{current?.label}</span>
        <span className="Commets-chevron"><Icon name="chevron" /></span>
      </button>
      {open && (
        <ul className={`Commets-pop Commets-menu ${up ? 'Commets-menuUp' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button type="button" role="option" aria-selected={o.value === value} className="Commets-option" onClick={() => { onChange(o.value); setOpen(false) }}>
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
    <div className={`Commets-datepicker ${open ? 'Commets-isOpen' : ''}`} ref={ref}>
      <button type="button" className="Commets-control Commets-dateControl" aria-expanded={open} onClick={toggle}>
        <Icon name="calendar" />
        <span>{text}</span>
      </button>
      {open && (
        <div className="Commets-pop Commets-calendar" role="dialog" aria-label="Choose date">
          {range && (
            <div className="Commets-presets">
              <button type="button" onClick={() => preset(0)}>Today</button>
              <button type="button" onClick={() => preset(1, 0)}>Yesterday</button>
              <button type="button" onClick={() => preset(6)}>Last 7 days</button>
              <button type="button" onClick={() => preset(29)}>Last 30 days</button>
            </div>
          )}
          <div className="Commets-calHead">
            <button type="button" className="Commets-calNav" onClick={() => move(-1)} aria-label="Previous month"><Icon name="left" /></button>
            <div className="Commets-calTitle">
              <select value={month} aria-label="Month" onChange={(e) => setView(new Date(year, Number(e.target.value), 1))}>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={year} aria-label="Year" onChange={(e) => setView(new Date(Number(e.target.value), month, 1))}>
                {Array.from({ length: 11 }, (_, i) => year - 5 + i).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button type="button" className="Commets-calNav" onClick={() => move(1)} aria-label="Next month"><Icon name="right" /></button>
          </div>
          <div className="Commets-calGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d} className="Commets-weekday">{d}</span>)}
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
                  className={['Commets-day', d.getMonth() !== month && 'Commets-dayMuted', key === today && 'Commets-dayToday', between && 'Commets-dayBetween', selected && 'Commets-daySelected'].filter(Boolean).join(' ')}
                  onMouseEnter={() => setHover(key)}
                  onClick={() => pick(key)}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          {range && (
            <div className="Commets-calFoot">
              <button type="button" className="Commets-btn Commets-btnGhost" onClick={() => { setDraft({ start: '', end: '' }); onChange('', ''); setOpen(false) }}>Clear</button>
              <button type="button" className="Commets-btn Commets-btnPrimary" disabled={!draft.start} onClick={apply}>Apply</button>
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
    if (!boxRef.current.contains(document.activeElement)) boxRef.current.focus()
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
    <div className={`Commets-portal Commets-overlay ${closing ? 'Commets-isClosing' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="Commets-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={boxRef}>
        <div className="Commets-modalHead">
          <h3>{title}</h3>
          <button type="button" className="Commets-modalClose" onClick={close} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="Commets-modalBody">{children(close)}</div>
      </div>
    </div>,
    document.body,
  )
}

const Avatar = ({ user, src }) => {
  const [failed, setFailed] = useState(false)
  return (
    <span className="Commets-avatar">
      {src && !failed
        ? <img src={src} alt={user} onError={() => setFailed(true)} />
        : user.split(' ').map((w) => w[0]).slice(0, 2).join('')}
    </span>
  )
}

const Status = ({ value }) => (
  <span className={`Commets-status Commets-status${value}`}>
    {value === 'Approved' && <Icon name="check" size={16} />}
    {value}
  </span>
)

/* ---------- Popup contents ---------- */
const ReplyForm = ({ comment, onSend, close }) => {
  const [text, setText] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSend(comment.id, text.trim())
    close()
  }

  return (
    <form className="Commets-form" onSubmit={submit}>
      <blockquote className="Commets-quote"><strong>{comment.user}</strong>{comment.text}</blockquote>
      <label className="Commets-field">
        <span>Your reply</span>
        <textarea rows="4" maxLength="500" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your reply..." />
        <small>{text.length}/500</small>
      </label>
      <div className="Commets-modalFoot">
        <button type="button" className="Commets-btn Commets-btnGhost" onClick={close}>Cancel</button>
        <button type="submit" className="Commets-btn Commets-btnPrimary" disabled={!text.trim()}>Send reply</button>
      </div>
    </form>
  )
}

const NewsForm = ({ onSave, close }) => {
  const [form, setForm] = useState({ title: '', category: 'News', date: toKey(new Date()), description: '', image: '' })
  const [errors, setErrors] = useState({})
  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((x) => ({ ...x, [key]: '' }))
  }

  const upload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      setErrors((x) => ({ ...x, image: 'Choose an image under 2 MB' }))
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => { set('image', reader.result) }
    reader.readAsDataURL(file)
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (!form.title.trim()) next.title = 'Title is required'
    if (!form.description.trim()) next.description = 'Description is required'
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({ ...form, id: Date.now(), title: form.title.trim(), description: form.description.trim() })
    close()
  }

  return (
    <form className="Commets-form" onSubmit={submit} noValidate>
      <label className="Commets-field">
        <span>News title *</span>
        <input autoFocus value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Enter headline" />
        {errors.title && <em>{errors.title}</em>}
      </label>
      <div className="Commets-formRow">
        <div className="Commets-field">
          <span>Category</span>
          <Dropdown label="Category" value={form.category} onChange={(v) => set('category', v)} options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
        </div>
        <div className="Commets-field">
          <span>Publish date</span>
          <DatePicker start={form.date} end={form.date} onChange={(v) => set('date', v)} placeholder="Select date" />
        </div>
      </div>
      <label className="Commets-field">
        <span>Description *</span>
        <textarea rows="4" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Write the news..." />
        {errors.description && <em>{errors.description}</em>}
      </label>
      <label className="Commets-field">
        <span>Cover image (optional)</span>
        <input type="file" accept="image/*" onChange={upload} />
        {errors.image && <em>{errors.image}</em>}
      </label>
      {form.image && <img className="Commets-preview" src={form.image} alt="Cover preview" />}
      <div className="Commets-modalFoot">
        <button type="button" className="Commets-btn Commets-btnGhost" onClick={close}>Cancel</button>
        <button type="submit" className="Commets-btn Commets-btnPrimary">Publish news</button>
      </div>
    </form>
  )
}

/* ---------- Main component ---------- */
const emptyFilters = { status: 'all', page: 'all', start: '', end: '' }

const Commets = () => {
  const [comments, setComments] = useState(initialComments)
  const [draft, setDraft] = useState(emptyFilters)
  const [filters, setFilters] = useState(emptyFilters)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [modal, setModal] = useState(null) // { type, id }
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = (text) => setToast({ text, key: Date.now() })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return comments.filter((c) => {
      const day = c.date.slice(0, 10)
      return (filters.status === 'all' || c.status === filters.status)
        && (filters.page === 'all' || c.on === filters.page)
        && (!filters.start || (day >= filters.start && day <= filters.end))
        && (!q || `${c.user} ${c.text} ${c.on}`.toLowerCase().includes(q))
    })
  }, [comments, filters, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const current = Math.min(page, totalPages)
  const first = (current - 1) * perPage
  const rows = filtered.slice(first, first + perPage)
  const allChecked = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const active = comments.find((c) => c.id === modal?.id)

  const applyFilters = () => { setFilters(draft); setPage(1); setSelected([]) }
  const reset = () => {
    setDraft(emptyFilters)
    setFilters(emptyFilters)
    setSearch('')
    setSelected([])
    setPage(1)
    notify('Filters reset')
  }

  const toggleAll = () => setSelected(allChecked ? [] : rows.map((r) => r.id))
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const goTo = (p) => { setPage(p); setSelected([]) }

  const setStatus = (id, status) => {
    setComments((list) => list.map((c) => (c.id === id ? { ...c, status } : c)))
    notify(`Marked as ${status}`)
  }
  const sendReply = (id, text) => {
    setComments((list) => list.map((c) => (c.id === id ? { ...c, replies: [...c.replies, text] } : c)))
    notify('Reply sent')
  }
  const remove = (ids) => {
    setComments((list) => list.filter((c) => !ids.includes(c.id)))
    setSelected((s) => s.filter((x) => !ids.includes(x)))
    notify(ids.length > 1 ? `${ids.length} comments deleted` : 'Comment deleted')
  }
  // New news is added as the first row of the table
  const addNews = ({ id, title, category, date, description, image }) => {
    const now = new Date()
    const row = {
      id,
      user: 'Admin User',
      avatar: image,
      text: title,
      description,
      image,
      on: category,
      date: `${date}T${pad(now.getHours())}:${pad(now.getMinutes())}`,
      status: 'Approved',
      replies: [],
    }
    setComments((list) => [row, ...list])
    // Clear filters and go to page 1 so the new row is always visible
    setDraft(emptyFilters)
    setFilters(emptyFilters)
    setSearch('')
    setSelected([])
    setPage(1)
    notify('News added to the table')
  }

  const closeModal = useMemo(() => () => setModal(null), [])

  return (
    <div className="Commets">
      <div className="Commets-card">
        <div className="Commets-top">
          <h2 className="Commets-title">Comments</h2>
          <button type="button" className="Commets-btn Commets-btnPrimary" onClick={() => setModal({ type: 'news' })}>
            <Icon name="plus" /> Add News
          </button>
        </div>

        <div className="Commets-filters">
          <Dropdown label="Status" value={draft.status} onChange={(status) => setDraft({ ...draft, status })}
            options={[{ value: 'all', label: 'All Status' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
          <Dropdown label="Page" value={draft.page} onChange={(p) => setDraft({ ...draft, page: p })}
            options={[{ value: 'all', label: 'All Pages' }, ...CATEGORIES.map((s) => ({ value: s, label: s }))]} />
          <DatePicker range start={draft.start} end={draft.end} placeholder="Select Date Range"
            onChange={(start, end) => setDraft((d) => ({ ...d, start, end }))} />
          <button type="button" className="Commets-btn Commets-btnPrimary" onClick={applyFilters}><Icon name="filter" /> Filter</button>
          <button type="button" className="Commets-btn Commets-btnReset" onClick={reset}><Icon name="reset" /> Reset</button>
        </div>

        <label className="Commets-search">
          <Icon name="search" />
          <input type="search" value={search} placeholder="Search comments..." onChange={(e) => { setSearch(e.target.value); setPage(1); setSelected([]) }} />
        </label>

        {selected.length > 0 && (
          <div className="Commets-bulk">
            <span>{selected.length} selected</span>
            <button type="button" className="Commets-btn Commets-btnReset" onClick={() => setModal({ type: 'bulk' })}>
              <Icon name="trash" /> Delete selected
            </button>
          </div>
        )}

        <div className="Commets-tableWrap">
          <table className="Commets-table">
            <thead>
              <tr>
                <th><input type="checkbox" className="Commets-check" aria-label="Select all" checked={allChecked} onChange={toggleAll} /></th>
                <th>#</th><th>User</th><th>Comment</th><th>On</th><th>Date</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <tr key={c.id} className={selected.includes(c.id) ? 'Commets-rowSelected' : ''}>
                  <td className="Commets-cellCheck"><input type="checkbox" className="Commets-check" aria-label={`Select ${c.user}`} checked={selected.includes(c.id)} onChange={() => toggleOne(c.id)} /></td>
                  <td className="Commets-cellNum">{first + i + 1}</td>
                  <td className="Commets-cellUser"><div className="Commets-user"><Avatar user={c.user} src={c.avatar} /><span>{c.user}</span></div></td>
                  <td className="Commets-cellText" data-label="Comment"><p>{c.text}</p></td>
                  <td data-label="On">{c.on}</td>
                  <td data-label="Date"><div className="Commets-date">{formatDate(c.date)}<small>{formatTime(c.date)}</small></div></td>
                  <td data-label="Status"><Status value={c.status} /></td>
                  <td className="Commets-cellActions">
                    <div className="Commets-actions">
                      <button type="button" className="Commets-action Commets-actionView" title="View" aria-label={`View comment by ${c.user}`} onClick={() => setModal({ type: 'view', id: c.id })}><Icon name="eye" /></button>
                      <button type="button" className="Commets-action Commets-actionReply" title="Reply" aria-label={`Reply to ${c.user}`} onClick={() => setModal({ type: 'reply', id: c.id })}><Icon name="reply" /></button>
                      <button type="button" className="Commets-action Commets-actionDelete" title="Delete" aria-label={`Delete comment by ${c.user}`} onClick={() => setModal({ type: 'delete', id: c.id })}><Icon name="trash" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <div className="Commets-empty">No comments found. Try changing the filters.</div>}
        </div>

        <div className="Commets-footer">
          <span>Showing {filtered.length ? first + 1 : 0} to {first + rows.length} of {filtered.length} comments</span>
          <div className="Commets-footerRight">
            <nav className="Commets-pagination" aria-label="Pagination">
              <button type="button" className="Commets-page" aria-label="First page" disabled={current === 1} onClick={() => goTo(1)}><Icon name="first" /></button>
              <button type="button" className="Commets-page" aria-label="Previous page" disabled={current === 1} onClick={() => goTo(current - 1)}><Icon name="left" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button type="button" key={p} className={`Commets-page ${p === current ? 'Commets-pageActive' : ''}`} onClick={() => goTo(p)}>{p}</button>
              ))}
              <button type="button" className="Commets-page" aria-label="Next page" disabled={current === totalPages} onClick={() => goTo(current + 1)}><Icon name="right" /></button>
              <button type="button" className="Commets-page" aria-label="Last page" disabled={current === totalPages} onClick={() => goTo(totalPages)}><Icon name="last" /></button>
            </nav>
            <Dropdown up className="Commets-perPage" label="Rows per page" value={perPage} onChange={(v) => { setPerPage(v); goTo(1) }}
              options={[5, 10, 20, 50].map((n) => ({ value: n, label: `${n} / page` }))} />
          </div>
        </div>
      </div>

      {modal?.type === 'news' && (
        <Modal title="Add News" onClose={closeModal}>{(close) => <NewsForm onSave={addNews} close={close} />}</Modal>
      )}

      {modal?.type === 'view' && active && (
        <Modal title={active.description ? 'News Details' : 'Comment Details'} onClose={closeModal}>
          {(close) => (
            <div className="Commets-form">
              <div className="Commets-user"><Avatar user={active.user} src={active.avatar} /><span>{active.user}</span><Status value={active.status} /></div>
              <p className="Commets-fullText">{active.text}</p>
              {active.image && <img className="Commets-preview" src={active.image} alt="News cover" />}
              {active.description && <p className="Commets-description">{active.description}</p>}
              <small className="Commets-meta">On {active.on} · {formatDate(active.date)}, {formatTime(active.date)}</small>
              {active.replies.map((r, i) => <blockquote key={i} className="Commets-quote"><strong>Your reply</strong>{r}</blockquote>)}
              <div className="Commets-modalFoot">
                {STATUSES.filter((s) => s !== active.status).map((s) => (
                  <button type="button" key={s} className="Commets-btn Commets-btnGhost" onClick={() => setStatus(active.id, s)}>Mark {s}</button>
                ))}
                <button type="button" className="Commets-btn Commets-btnPrimary" onClick={close}>Done</button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {modal?.type === 'reply' && active && (
        <Modal title="Reply to Comment" onClose={closeModal}>{(close) => <ReplyForm comment={active} onSend={sendReply} close={close} />}</Modal>
      )}

      {(modal?.type === 'bulk' || (modal?.type === 'delete' && active)) && (
        <Modal title="Confirm Delete" onClose={closeModal}>
          {(close) => (
            <div className="Commets-form">
              <p className="Commets-fullText">
                {modal.type === 'bulk' ? `Delete ${selected.length} selected comments?` : `Delete the comment by ${active.user}?`} This cannot be undone.
              </p>
              <div className="Commets-modalFoot">
                <button type="button" className="Commets-btn Commets-btnGhost" onClick={close}>Cancel</button>
                <button type="button" className="Commets-btn Commets-btnPrimary" onClick={() => { remove(modal.type === 'bulk' ? selected : [modal.id]); setModal(null) }}>
                  <Icon name="trash" /> Delete
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast && createPortal(
        <div key={toast.key} className="Commets-portal Commets-toast" role="status"><Icon name="check" /> {toast.text}</div>,
        document.body,
      )}
    </div>
  )
}

export default Commets