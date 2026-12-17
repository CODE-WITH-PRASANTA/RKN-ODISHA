import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './Commets.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const COMMENTS_API = `${BASE_API}/news-comments`
const NEWS_API = `${BASE_API}/news`

const mapCommentRow = (c) => ({
  id: c._id || c.id,
  newsId: c.newsId || '',
  newsTitle: c.newsTitle || '',
  author: c.author || 'Reader',
  email: c.email || '',
  avatar: '',
  articleNo:
    c.articleNo ||
    (c.newsId ? `ART-${String(c.newsId).slice(-5).toUpperCase()}` : 'ART-00000'),
  comment: c.body || '',
  published: c.status === 'Published',
  status: c.status || 'Draft',
  date: c.createdAt || new Date().toISOString(),
})

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/* ---------- Helpers ---------- */
const pad = (n) => String(n).padStart(2, '0')
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromKey = (k) => new Date(`${k}T00:00`)
const formatDate = (v) =>
  new Date(v).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const formatTime = (v) =>
  new Date(v).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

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
  edit: <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />,
  check: <path d="m5 12 5 5 9-10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  article: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8" />,
}

const Icon = ({ name, size = 18 }) => (
  <svg
    className="Commets-icon"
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
    <div className={`Commets-dropdown ${className} ${open ? 'Commets-isOpen' : ''}`} ref={ref}>
      <button
        type="button"
        className="Commets-control"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>{current?.label}</span>
        <span className="Commets-chevron"><Icon name="chevron" /></span>
      </button>
      {open && (
        <ul className={`Commets-pop Commets-menu ${up ? 'Commets-menuUp' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className="Commets-option"
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---------- Date / Range Picker ---------- */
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
  if (start) {
    text =
      range && end !== start
        ? `${formatDate(fromKey(start))} – ${formatDate(fromKey(end))}`
        : formatDate(fromKey(start))
  }

  return (
    <div className={`Commets-datepicker ${open ? 'Commets-isOpen' : ''}`} ref={ref}>
      <button
        type="button"
        className="Commets-control Commets-dateControl"
        aria-expanded={open}
        onClick={toggle}
      >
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
            <button type="button" className="Commets-calNav" onClick={() => move(-1)} aria-label="Previous month">
              <Icon name="left" />
            </button>
            <div className="Commets-calTitle">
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
            <button type="button" className="Commets-calNav" onClick={() => move(1)} aria-label="Next month">
              <Icon name="right" />
            </button>
          </div>
          <div className="Commets-calGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} className="Commets-weekday">{d}</span>
            ))}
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
                  className={[
                    'Commets-day',
                    d.getMonth() !== month && 'Commets-dayMuted',
                    key === today && 'Commets-dayToday',
                    between && 'Commets-dayBetween',
                    selected && 'Commets-daySelected',
                  ]
                    .filter(Boolean)
                    .join(' ')}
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
              <button
                type="button"
                className="Commets-btn Commets-btnGhost"
                onClick={() => {
                  setDraft({ start: '', end: '' })
                  onChange('', '')
                  setOpen(false)
                }}
              >
                Clear
              </button>
              <button
                type="button"
                className="Commets-btn Commets-btnPrimary"
                disabled={!draft.start}
                onClick={apply}
              >
                Apply
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Premium Modal ---------- */
const Modal = ({ title, subtitle, badge, onClose, children }) => {
  const [closing, setClosing] = useState(false)
  const boxRef = useRef(null)
  const close = () => setClosing(true)

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!boxRef.current?.contains(document.activeElement)) boxRef.current?.focus()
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
    <div
      className={`Commets-portal Commets-overlay ${closing ? 'Commets-isClosing' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="Commets-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={boxRef}
      >
        <div className="Commets-modalHead">
          <div className="Commets-modalHeadText">
            {badge && <span className="Commets-modalBadge">{badge}</span>}
            <h3>{title}</h3>
            {subtitle && <p className="Commets-modalSub">{subtitle}</p>}
          </div>
          <button type="button" className="Commets-modalClose" onClick={close} aria-label="Close">
            <Icon name="close" />
          </button>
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
      {src && !failed ? (
        <img src={src} alt={user} onError={() => setFailed(true)} />
      ) : (
        user
          .trim()
          .split(/\s+/)
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()
      )}
    </span>
  )
}

const PublishSwitch = ({ checked, onChange, label }) => (
  <div className="Commets-publishWrap">
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`Commets-switch ${checked ? 'is-on' : 'is-off'}`}
      onClick={() => onChange(!checked)}
    >
      <span className="Commets-switchThumb" />
    </button>
    <span className={`Commets-publishTag ${checked ? 'is-on' : 'is-off'}`}>
      {checked ? 'Published' : 'Draft'}
    </span>
  </div>
)

/* ---------- Edit / Add Comment Form ---------- */
const CommentEditorForm = ({ initial, newsList = [], onSave, close, submitLabel = 'Save changes' }) => {
  const [form, setForm] = useState({
    author: initial?.author || '',
    newsId: initial?.newsId || newsList[0]?._id || newsList[0]?.id || '',
    articleNo: initial?.articleNo || '',
    comment: initial?.comment || '',
    published: initial?.published ?? false,
    date: initial?.date ? initial.date.slice(0, 10) : toKey(new Date()),
  })
  const [errors, setErrors] = useState({})

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = {}
    if (!form.author.trim()) next.author = 'Author name is required'
    if (!initial && !form.newsId) next.newsId = 'Please select a news article'
    if (!form.comment.trim()) next.comment = 'Comment text is required'
    setErrors(next)
    if (Object.keys(next).length) return

    const now = new Date()
    const timePart = initial?.date?.includes('T')
      ? initial.date.slice(11, 16)
      : `${pad(now.getHours())}:${pad(now.getMinutes())}`

    onSave({
      ...initial,
      newsId: form.newsId,
      author: form.author.trim(),
      articleNo: form.articleNo.trim().toUpperCase(),
      comment: form.comment.trim(),
      published: form.published,
      date: `${form.date || toKey(now)}T${timePart}`,
    })
    close()
  }

  return (
    <form className="Commets-form" onSubmit={handleSubmit} noValidate>
      <div className="Commets-formRow">
        <label className="Commets-field">
          <span>Author Name *</span>
          <input
            autoFocus
            value={form.author}
            onChange={(e) => setField('author', e.target.value)}
            placeholder="e.g. Subham Mohanty"
          />
          {errors.author && <em>{errors.author}</em>}
        </label>

        {initial ? (
          <label className="Commets-field">
            <span>Article</span>
            <input
              value={initial.newsTitle || form.articleNo}
              readOnly
              disabled
            />
          </label>
        ) : (
          <label className="Commets-field">
            <span>News Article *</span>
            <select
              value={form.newsId}
              onChange={(e) => setField('newsId', e.target.value)}
            >
              <option value="">Select news article</option>
              {newsList.map((n) => (
                <option key={n._id || n.id} value={n._id || n.id}>
                  {n.title}
                </option>
              ))}
            </select>
            {errors.newsId && <em>{errors.newsId}</em>}
          </label>
        )}
      </div>

      <div className="Commets-formRow Commets-formRowMeta">
        <div className="Commets-field">
          <span>Publish State</span>
          <div className="Commets-inlineSwitchBox">
            <PublishSwitch
              checked={form.published}
              onChange={(val) => setField('published', val)}
              label="Toggle comment publish state"
            />
          </div>
        </div>

        <div className="Commets-field">
          <span>Date</span>
          <DatePicker
            start={form.date}
            end={form.date}
            onChange={(v) => setField('date', v)}
            placeholder="Select date"
          />
        </div>
      </div>

      <label className="Commets-field">
        <span>Comment *</span>
        <textarea
          rows="4"
          maxLength="600"
          value={form.comment}
          onChange={(e) => setField('comment', e.target.value)}
          placeholder="Write or edit the reader comment..."
        />
        <div className="Commets-fieldMetaRow">
          {errors.comment ? <em>{errors.comment}</em> : <span />}
          <small>{form.comment.length}/600</small>
        </div>
      </label>

      <div className="Commets-modalFoot">
        <button type="button" className="Commets-btn Commets-btnGhost" onClick={close}>
          Cancel
        </button>
        <button type="submit" className="Commets-btn Commets-btnPrimary">
          <Icon name="check" size={16} /> {submitLabel}
        </button>
      </div>
    </form>
  )
}

/* ---------- Main Component ---------- */
const emptyFilters = { publish: 'all', article: 'all', start: '', end: '' }

const Commets = () => {
  const [comments, setComments] = useState([])
  const [newsList, setNewsList] = useState([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState(emptyFilters)
  const [filters, setFilters] = useState(emptyFilters)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [modal, setModal] = useState(null) // { type: 'add' | 'view' | 'edit' | 'delete' | 'bulk', id }
  const [toast, setToast] = useState(null)

  const fetchComments = async () => {
    try {
      setLoading(true)
      const [cRes, nRes] = await Promise.all([
        fetch(COMMENTS_API),
        fetch(NEWS_API),
      ])
      const cJson = await cRes.json().catch(() => ({}))
      const nJson = await nRes.json().catch(() => [])
      const rows = Array.isArray(cJson?.data) ? cJson.data.map(mapCommentRow) : []
      setComments(rows)
      const nRows = Array.isArray(nJson) ? nJson : Array.isArray(nJson?.data) ? nJson.data : []
      setNewsList(nRows)
    } catch {
      setComments([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = (text) => setToast({ text, key: Date.now() })

  const articleOptions = useMemo(() => {
    const unique = Array.from(new Set(comments.map((c) => c.articleNo)))
    return [{ value: 'all', label: 'All Articles' }, ...unique.map((a) => ({ value: a, label: a }))]
  }, [comments])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return comments.filter((c) => {
      const day = c.date.slice(0, 10)
      const matchPublish =
        filters.publish === 'all' ||
        (filters.publish === 'on' && c.published) ||
        (filters.publish === 'off' && !c.published)
      const matchArticle = filters.article === 'all' || c.articleNo === filters.article
      const matchDate = !filters.start || (day >= filters.start && day <= filters.end)
      const matchSearch =
        !q ||
        `${c.author} ${c.articleNo} ${c.comment} ${c.published ? 'published on' : 'off'}`
          .toLowerCase()
          .includes(q)
      return matchPublish && matchArticle && matchDate && matchSearch
    })
  }, [comments, filters, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const current = Math.min(page, totalPages)
  const first = (current - 1) * perPage
  const rows = filtered.slice(first, first + perPage)
  const allChecked = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const active = comments.find((c) => c.id === modal?.id)

  const applyFilters = () => {
    setFilters(draft)
    setPage(1)
    setSelected([])
  }

  const resetFilters = () => {
    setDraft(emptyFilters)
    setFilters(emptyFilters)
    setSearch('')
    setSelected([])
    setPage(1)
    notify('Filters reset')
  }

  const toggleAll = () => setSelected(allChecked ? [] : rows.map((r) => r.id))
  const toggleOne = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const goTo = (p) => {
    setPage(p)
    setSelected([])
  }

  const togglePublish = async (id, nextVal) => {
    try {
      const res = await fetch(`${COMMENTS_API}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextVal ? 'Published' : 'Draft' }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to update status')
      const updated = mapCommentRow(json.data)
      setComments((list) => list.map((c) => (c.id === id ? updated : c)))
      notify(nextVal ? 'Comment published' : 'Comment moved to Draft')
    } catch (err) {
      notify(err?.message || 'Failed to update status')
    }
  }

  const saveEdited = async (updated) => {
    try {
      const res = await fetch(`${COMMENTS_API}/${updated.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: updated.author,
          body: updated.comment,
          status: updated.published ? 'Published' : 'Draft',
        }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to update comment')
      const saved = mapCommentRow(json.data)
      setComments((list) => list.map((c) => (c.id === saved.id ? saved : c)))
      notify('Comment updated')
    } catch (err) {
      notify(err?.message || 'Failed to update comment')
    }
  }

  const addComment = async (created) => {
    try {
      const res = await fetch(COMMENTS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newsId: created.newsId,
          author: created.author,
          body: created.comment,
          status: created.published ? 'Published' : 'Draft',
          fromAdmin: true,
        }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to add comment')
      const newRow = mapCommentRow(json.data)
      setComments((list) => [newRow, ...list])
      setDraft(emptyFilters)
      setFilters(emptyFilters)
      setSearch('')
      setSelected([])
      setPage(1)
      notify('New comment added')
    } catch (err) {
      notify(err?.message || 'Failed to add comment')
    }
  }

  const remove = async (ids) => {
    try {
      if (ids.length > 1) {
        const res = await fetch(`${COMMENTS_API}/bulk-delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        })
        if (!res.ok) throw new Error('Failed to delete comments')
      } else if (ids.length === 1) {
        const res = await fetch(`${COMMENTS_API}/${ids[0]}`, { method: 'DELETE' })
        if (!res.ok) throw new Error('Failed to delete comment')
      }
      setComments((list) => list.filter((c) => !ids.includes(c.id)))
      setSelected((s) => s.filter((x) => !ids.includes(x)))
      notify(ids.length > 1 ? `${ids.length} comments deleted` : 'Comment deleted')
    } catch (err) {
      notify(err?.message || 'Failed to delete comment')
    }
  }

  const closeModal = useMemo(() => () => setModal(null), [])

  return (
    <div className="Commets">
      <div className="Commets-card">
        <div className="Commets-top">
          <div>
            <h2 className="Commets-title">Comments Management</h2>
            <p className="Commets-sub">Moderate reader comments, control publish switches, and manage article discussions.</p>
          </div>
          <button
            type="button"
            className="Commets-btn Commets-btnPrimary"
            onClick={() => setModal({ type: 'add' })}
          >
            <Icon name="plus" /> Add Comment
          </button>
        </div>

        <div className="Commets-filters">
          <Dropdown
            label="Publish State"
            value={draft.publish}
            onChange={(publish) => setDraft({ ...draft, publish })}
            options={[
              { value: 'all', label: 'All Publish States' },
              { value: 'on', label: 'Published' },
              { value: 'off', label: 'Draft' },
            ]}
          />
          <Dropdown
            label="Article Number"
            value={draft.article}
            onChange={(article) => setDraft({ ...draft, article })}
            options={articleOptions}
          />
          <DatePicker
            range
            start={draft.start}
            end={draft.end}
            placeholder="Select Date Range"
            onChange={(start, end) => setDraft((d) => ({ ...d, start, end }))}
          />
          <button type="button" className="Commets-btn Commets-btnPrimary" onClick={applyFilters}>
            <Icon name="filter" /> Filter
          </button>
          <button type="button" className="Commets-btn Commets-btnReset" onClick={resetFilters}>
            <Icon name="reset" /> Reset
          </button>
        </div>

        <label className="Commets-search">
          <Icon name="search" />
          <input
            type="search"
            value={search}
            placeholder="Search by SL, author name, article number, or comment..."
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
              setSelected([])
            }}
          />
        </label>

        {selected.length > 0 && (
          <div className="Commets-bulk">
            <span>{selected.length} selected</span>
            <button
              type="button"
              className="Commets-btn Commets-btnReset"
              onClick={() => setModal({ type: 'bulk' })}
            >
              <Icon name="trash" /> Delete selected
            </button>
          </div>
        )}

        <div className="Commets-tableWrap">
          <table className="Commets-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    className="Commets-check"
                    aria-label="Select all"
                    checked={allChecked}
                    onChange={toggleAll}
                  />
                </th>
                <th>SL No.</th>
                <th>Author Name</th>
                <th>Article Number</th>
                <th>Comments</th>
                <th>Publish On / Off</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => {
                const slNumber = first + i + 1
                return (
                  <tr key={c.id} className={selected.includes(c.id) ? 'Commets-rowSelected' : ''}>
                    <td className="Commets-cellCheck">
                      <input
                        type="checkbox"
                        className="Commets-check"
                        aria-label={`Select comment by ${c.author}`}
                        checked={selected.includes(c.id)}
                        onChange={() => toggleOne(c.id)}
                      />
                    </td>
                    <td className="Commets-cellNum" data-label="SL No.">
                      <span className="Commets-slBadge">#{slNumber}</span>
                    </td>
                    <td className="Commets-cellUser" data-label="Author Name">
                      <div className="Commets-user">
                        <Avatar user={c.author} src={c.avatar} />
                        <div className="Commets-userMeta">
                          <span>{c.author}</span>
                          <small>{formatDate(c.date)} · {formatTime(c.date)}</small>
                        </div>
                      </div>
                    </td>
                    <td className="Commets-cellArticle" data-label="Article Number">
                      <span className="Commets-articlePill" title={c.newsTitle || c.articleNo}>
                        <Icon name="article" size={14} />
                        {c.articleNo}
                      </span>
                      {c.newsTitle && (
                        <small style={{ display: 'block', marginTop: 4, color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.newsTitle}
                        </small>
                      )}
                    </td>
                    <td className="Commets-cellText" data-label="Comments">
                      <p>{c.comment}</p>
                    </td>
                    <td className="Commets-cellPublish" data-label="Publish On / Off">
                      <PublishSwitch
                        checked={c.published}
                        onChange={(val) => togglePublish(c.id, val)}
                        label={`Publish toggle for ${c.author}`}
                      />
                    </td>
                    <td className="Commets-cellActions" data-label="Actions">
                      <div className="Commets-actions">
                        <button
                          type="button"
                          className="Commets-action Commets-actionView"
                          title="View"
                          aria-label={`View comment by ${c.author}`}
                          onClick={() => setModal({ type: 'view', id: c.id })}
                        >
                          <Icon name="eye" />
                        </button>
                        <button
                          type="button"
                          className="Commets-action Commets-actionEdit"
                          title="Edit"
                          aria-label={`Edit comment by ${c.author}`}
                          onClick={() => setModal({ type: 'edit', id: c.id })}
                        >
                          <Icon name="edit" />
                        </button>
                        <button
                          type="button"
                          className="Commets-action Commets-actionDelete"
                          title="Delete"
                          aria-label={`Delete comment by ${c.author}`}
                          onClick={() => setModal({ type: 'delete', id: c.id })}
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
          {loading && (
            <div className="Commets-empty">Loading comments...</div>
          )}
          {!loading && rows.length === 0 && (
            <div className="Commets-empty">No comments found. Try adjusting your search or filters.</div>
          )}
        </div>

        <div className="Commets-footer">
          <span>
            Showing {filtered.length ? first + 1 : 0} to {first + rows.length} of {filtered.length} comments
          </span>
          <div className="Commets-footerRight">
            <nav className="Commets-pagination" aria-label="Pagination">
              <button
                type="button"
                className="Commets-page"
                aria-label="First page"
                disabled={current === 1}
                onClick={() => goTo(1)}
              >
                <Icon name="first" />
              </button>
              <button
                type="button"
                className="Commets-page"
                aria-label="Previous page"
                disabled={current === 1}
                onClick={() => goTo(current - 1)}
              >
                <Icon name="left" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  type="button"
                  key={p}
                  className={`Commets-page ${p === current ? 'Commets-pageActive' : ''}`}
                  onClick={() => goTo(p)}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                className="Commets-page"
                aria-label="Next page"
                disabled={current === totalPages}
                onClick={() => goTo(current + 1)}
              >
                <Icon name="right" />
              </button>
              <button
                type="button"
                className="Commets-page"
                aria-label="Last page"
                disabled={current === totalPages}
                onClick={() => goTo(totalPages)}
              >
                <Icon name="last" />
              </button>
            </nav>
            <Dropdown
              up
              className="Commets-perPage"
              label="Rows per page"
              value={perPage}
              onChange={(v) => {
                setPerPage(v)
                goTo(1)
              }}
              options={[5, 10, 20, 50].map((n) => ({ value: n, label: `${n} / page` }))}
            />
          </div>
        </div>
      </div>

      {modal?.type === 'add' && (
        <Modal
          title="Add New Comment"
          subtitle="Create a reader comment entry linked to an article number"
          badge="NEW ENTRY"
          onClose={closeModal}
        >
          {(close) => (
            <CommentEditorForm
              newsList={newsList}
              onSave={addComment}
              close={close}
              submitLabel="Create comment"
            />
          )}
        </Modal>
      )}

      {modal?.type === 'view' && active && (
        <Modal
          title="Comment Details"
          subtitle={`Article ${active.articleNo} · ${formatDate(active.date)}, ${formatTime(active.date)}`}
          badge={active.published ? 'PUBLISH ON' : 'PUBLISH OFF'}
          onClose={closeModal}
        >
          {(close) => (
            <div className="Commets-form Commets-viewBox">
              <div className="Commets-detailHeader">
                <div className="Commets-user">
                  <Avatar user={active.author} src={active.avatar} />
                  <div className="Commets-userMeta">
                    <span>{active.author}</span>
                    <small>Article No: {active.articleNo}</small>
                  </div>
                </div>
                <PublishSwitch
                  checked={active.published}
                  onChange={(val) => togglePublish(active.id, val)}
                  label="Toggle publish state in view modal"
                />
              </div>

              <blockquote className="Commets-quote Commets-quotePremium">
                {active.comment}
              </blockquote>

              <div className="Commets-modalFoot">
                <button
                  type="button"
                  className="Commets-btn Commets-btnGhost"
                  onClick={() => {
                    close()
                    setTimeout(() => setModal({ type: 'edit', id: active.id }), 200)
                  }}
                >
                  <Icon name="edit" size={16} /> Edit comment
                </button>
                <button type="button" className="Commets-btn Commets-btnPrimary" onClick={close}>
                  Done
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {modal?.type === 'edit' && active && (
        <Modal
          title="Edit Comment"
          subtitle={`Editing entry by ${active.author} (${active.articleNo})`}
          badge="EDIT MODE"
          onClose={closeModal}
        >
          {(close) => (
            <CommentEditorForm
              initial={active}
              onSave={saveEdited}
              close={close}
              submitLabel="Update comment"
            />
          )}
        </Modal>
      )}

      {(modal?.type === 'bulk' || (modal?.type === 'delete' && active)) && (
        <Modal
          title="Confirm Delete"
          subtitle="This action permanently removes the selected item(s)"
          badge="WARNING"
          onClose={closeModal}
        >
          {(close) => (
            <div className="Commets-form">
              <div className="Commets-dangerBanner">
                <p className="Commets-fullText">
                  {modal.type === 'bulk'
                    ? `Delete ${selected.length} selected comments?`
                    : `Delete comment by ${active.author} on article ${active.articleNo}?`}
                </p>
                <small>This cannot be undone.</small>
              </div>
              <div className="Commets-modalFoot">
                <button type="button" className="Commets-btn Commets-btnGhost" onClick={close}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="Commets-btn Commets-btnDanger"
                  onClick={() => {
                    remove(modal.type === 'bulk' ? selected : [modal.id])
                    setModal(null)
                  }}
                >
                  <Icon name="trash" size={16} /> Delete
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast &&
        createPortal(
          <div key={toast.key} className="Commets-portal Commets-toast" role="status">
            <Icon name="check" /> {toast.text}
          </div>,
          document.body,
        )}
    </div>
  )
}

export default Commets