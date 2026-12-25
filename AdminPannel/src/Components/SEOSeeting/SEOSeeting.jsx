import React, { useEffect, useRef, useState } from 'react'
import './SEOSeeting.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const API_SEO = `${BASE_API}/seo`

const DEFAULTS = {
  title: '',
  description: '',
  defaultKeywords: '',
  metaKeywords: '',
  analytics: '',
  favicon: '',
}
const toDate = d => {
  const parsed = d instanceof Date ? d : new Date(d || Date.now())
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}
const normalizeEntry = x => ({
  id: x?.id || x?._id || '',
  page: x?.page || '',
  slug: x?.slug || '',
  title: x?.title || '',
  description: x?.description || '',
  keywords: x?.keywords || '',
  status: x?.status === 'Inactive' ? 'Inactive' : 'Active',
  date: toDate(x?.date || x?.updatedAt || x?.createdAt),
})
const day = d => toDate(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const midnight = d => {
  const dt = toDate(d)
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate())
}

const PATHS = {
  gear: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  chart: 'M4 21V11M10 21V4M16 21v-7M21 21V8',
  save: 'M5 3h11l4 4v14H4V3zM8 3v6h8M8 21v-7h8v7',
  upload: 'M7 18a5 5 0 0 1-1-10 6 6 0 0 1 12 0 5 5 0 0 1 0 10M12 21v-9M8 15l4-4 4 4',
  down: 'M6 9l6 6 6-6',
  calendar: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  filter: 'M3 4h18l-7 8v7l-4 2v-9z',
  reset: 'M4 4v6h6M5 10a8 8 0 1 1-1 5',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  export: 'M12 3v11M7 10l5 5 5-5M4 20h16',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  edit: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
}
const Icon = ({ name }) => <svg className="SEOSeeting-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
const useOutside = (ref, close) => useEffect(() => {
  const handle = e => ref.current && !ref.current.contains(e.target) && close()
  document.addEventListener('pointerdown', handle)
  return () => document.removeEventListener('pointerdown', handle)
}, [])

const Dropdown = ({ value, options, onChange, label = v => v, up }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutside(ref, () => setOpen(false))
  return (
    <div ref={ref} className={`SEOSeeting-dropdown ${open ? 'is-open' : ''} ${up ? 'is-up' : ''}`}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) } }}>
      <button type="button" className="SEOSeeting-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{label(value)}</span><Icon name="down" />
      </button>
      <ul className="SEOSeeting-menu">
        {options.map(o => <li key={o}><button type="button" className={o === value ? 'is-selected' : ''} onClick={() => { onChange(o); setOpen(false) }}>{label(o)}</button></li>)}
      </ul>
    </div>
  )
}

const Calendar = ({ start, end, onPick }) => {
  const [view, setView] = useState(start || new Date())
  const y = view.getFullYear(), m = view.getMonth()
  const jump = (years, months) => setView(new Date(y + years, m + months, 1))
  return (
    <div className="SEOSeeting-calendar">
      <div className="SEOSeeting-calendarHead">
        <button type="button" aria-label="Previous year" onClick={() => jump(-1, 0)}>«</button>
        <button type="button" aria-label="Previous month" onClick={() => jump(0, -1)}>‹</button>
        <strong>{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
        <button type="button" aria-label="Next month" onClick={() => jump(0, 1)}>›</button>
        <button type="button" aria-label="Next year" onClick={() => jump(1, 0)}>»</button>
      </div>
      <div className="SEOSeeting-days">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <b key={d}>{d}</b>)}
        {Array.from({ length: new Date(y, m, 1).getDay() }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
          const d = new Date(y, m, i + 1)
          const edge = [start, end].some(x => x && +midnight(x) === +d)
          const inside = start && end && d > midnight(start) && d < midnight(end)
          const today = +d === +midnight(new Date())
          return <button type="button" key={i} onClick={() => onPick(d)}
            className={edge ? 'is-selected' : inside ? 'is-inside' : today ? 'is-today' : ''}>{i + 1}</button>
        })}
      </div>
    </div>
  )
}

const DateRange = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutside(ref, () => setOpen(false))
  const [start, end] = value
  const pick = d => {
    if (!start || end) return onChange([d, null])
    onChange(d < start ? [d, start] : [start, d])
    setOpen(false)
  }
  const preset = days => {
    const to = midnight(new Date())
    onChange([new Date(to.getFullYear(), to.getMonth(), to.getDate() - days + 1), to])
    setOpen(false)
  }
  return (
    <div className="SEOSeeting-range" ref={ref} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="SEOSeeting-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calendar" />
        <span>{start ? `${day(start)}${end ? ' - ' + day(end) : ''}` : 'Select Date Range'}</span>
      </button>
      {open && (
        <div className="SEOSeeting-popover">
          <Calendar key={start ? +start : 0} start={start} end={end} onPick={pick} />
          <div className="SEOSeeting-presets">
            <button type="button" onClick={() => preset(1)}>Today</button>
            <button type="button" onClick={() => preset(7)}>Last 7 days</button>
            <button type="button" onClick={() => preset(30)}>Last 30 days</button>
            <button type="button" onClick={() => onChange([null, null])}>Clear</button>
          </div>
        </div>
      )}
    </div>
  )
}

const Modal = ({ title, onClose, children }) => {
  const [closing, setClosing] = useState(false)
  const box = useRef(null)
  const close = after => {
    setClosing(true)
    setTimeout(() => { if (typeof after === 'function') after(); onClose() }, 220)
  }
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current.focus()
    return () => { document.body.style.overflow = previous }
  }, [])
  return (
    <div className={`SEOSeeting-overlay ${closing ? 'is-closing' : ''}`} onMouseDown={e => e.target === e.currentTarget && close()} onKeyDown={e => e.key === 'Escape' && close()}>
      <div className="SEOSeeting-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <header><h3>{title}</h3><button type="button" aria-label="Close" onClick={() => close()}>✕</button></header>
        {children(close)}
      </div>
    </div>
  )
}

const Field = ({ text, required, error, children }) => (
  <div className={`SEOSeeting-field ${error ? 'is-invalid' : ''}`}>
    <span>{text} {required && <em>*</em>}</span>
    {children}
    {error && <small className="SEOSeeting-error" role="alert">{error}</small>}
  </div>
)

const Settings = ({ onSave, notify }) => {
  const [saved, setSaved] = useState(DEFAULTS)
  const [f, setF] = useState(DEFAULTS)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const file = useRef(null)

  useEffect(() => {
    let active = true
    fetch(`${API_SEO}/settings`)
      .then(res => res.json())
      .then(json => {
        if (!active || !json?.success || !json?.data) return
        const loaded = {
          title: json.data.title ?? DEFAULTS.title,
          description: json.data.description ?? DEFAULTS.description,
          defaultKeywords: json.data.defaultKeywords ?? DEFAULTS.defaultKeywords,
          metaKeywords: json.data.metaKeywords ?? DEFAULTS.metaKeywords,
          analytics: json.data.analytics ?? '',
          favicon: json.data.favicon ?? '',
        }
        setSaved(loaded)
        setF(loaded)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const set = (key, value) => { setF(old => ({ ...old, [key]: value })); setErrors(old => ({ ...old, [key]: '' })) }
  const upload = chosen => {
    if (!chosen) return
    if (!/\.(ico|png)$/i.test(chosen.name) || chosen.size > 100 * 1024) return setErrors(old => ({ ...old, favicon: 'Choose an ICO or PNG up to 100KB.' }))
    const reader = new FileReader()
    reader.onload = () => set('favicon', reader.result)
    reader.readAsDataURL(chosen)
  }
  const submit = async e => {
    e.preventDefault()
    const found = {}
    if (!f.title.trim()) found.title = 'Enter the site title.'
    if (!f.description.trim()) found.description = 'Enter a meta description.'
    else if (f.description.length > 160) found.description = 'Keep it within 160 characters.'
    if (!f.defaultKeywords.trim()) found.defaultKeywords = 'Enter at least one keyword.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const res = await fetch(`${API_SEO}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Save failed')
      await onSave?.(f)
      setSaved(f)
      notify('SEO settings saved')
    } catch {
      notify('Settings not saved. Try again.')
    } finally {
      setBusy(false)
    }
  }
  const input = (key, text, required) => (
    <Field text={text} required={required} error={errors[key]}>
      <input className="SEOSeeting-control" aria-label={text} value={f[key]} onChange={e => set(key, e.target.value)} />
    </Field>
  )
  const area = (key, text, required) => (
    <Field text={text} required={required} error={errors[key]}>
      <textarea className={`SEOSeeting-control is-${key}`} aria-label={text} spellCheck={key !== 'analytics'} value={f[key]} onChange={e => set(key, e.target.value)} />
      {key === 'description' && <small className={`SEOSeeting-counter ${f[key].length > 160 ? 'is-over' : ''}`}>{f[key].length} / 160</small>}
    </Field>
  )
  return (
    <form className="SEOSeeting-settings" onSubmit={submit} noValidate>
      <div className="SEOSeeting-columns">
        <div>
          {input('title', 'Site Title', true)}
          {area('description', 'Meta Description', true)}
          {input('defaultKeywords', 'Default Keywords', true)}
        </div>
        <div>
          {input('metaKeywords', 'Meta Keywords')}
          <Field text="Favicon Icon" error={errors.favicon}>
            <label className="SEOSeeting-upload" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(e.dataTransfer.files[0]) }}>
              <input ref={file} type="file" accept=".ico,.png" onChange={e => { upload(e.target.files[0]); e.target.value = '' }} />
              {f.favicon ? <img src={f.favicon} alt="Favicon preview" /> : <span className="SEOSeeting-logo" />}
              <span><strong>Click to upload favicon</strong><small>Supports: ICO, PNG, (Max: 100KB)</small></span>
            </label>
          </Field>
          {area('analytics', 'Analytics Code (Google Analytics)')}
        </div>
      </div>
      <div className="SEOSeeting-buttons">
        <button type="submit" className="SEOSeeting-btn" disabled={busy}><Icon name="save" />{busy ? 'Saving...' : 'Save SEO Settings'}</button>
        <button type="button" className="SEOSeeting-btn is-light" onClick={() => setConfirm(true)}><Icon name="reset" />Reset Form</button>
      </div>
      {confirm && (
        <Modal title="Reset form?" onClose={() => setConfirm(false)}>
          {close => (
            <div className="SEOSeeting-body">
              <p>Unsaved changes will be replaced with your last saved settings.</p>
              <footer>
                <button type="button" className="SEOSeeting-btn is-light" onClick={() => close()}>Cancel</button>
                <button type="button" className="SEOSeeting-btn" onClick={() => close(() => { setF(saved); setErrors({}) })}>Reset Form</button>
              </footer>
            </div>
          )}
        </Modal>
      )}
    </form>
  )
}

const BLANK_ENTRY = { page: '', title: '', description: '', keywords: '', status: 'Active' }

const EntryForm = ({ item, items, onSave, onCancel, onDelete }) => {
  const [f, setF] = useState(item || BLANK_ENTRY)
  const [error, setError] = useState('')
  const [sure, setSure] = useState(false)

  useEffect(() => {
    setF(item || BLANK_ENTRY)
    setError('')
    setSure(false)
  }, [item])

  const set = (key, value) => { setF(old => ({ ...old, [key]: value })); setError('') }
  const submit = async e => {
    e.preventDefault()
    if (['page', 'title', 'description', 'keywords'].some(key => !f[key].trim())) return setError('Fill in all the fields.')
    if (items.some(x => x.id !== f.id && x.page.toLowerCase() === f.page.trim().toLowerCase())) return setError('This page already has SEO details.')
    if (f.description.length > 160) return setError('Keep the description within 160 characters.')
    const ok = await onSave({ ...f, page: f.page.trim(), date: new Date() })
    if (ok !== false) {
      setF(BLANK_ENTRY)
      onCancel?.()
    }
  }
  const input = (key, text) => <label>{text}<input className="SEOSeeting-control" value={f[key]} onChange={e => set(key, e.target.value)} /></label>
  return (
    <form className="SEOSeeting-form" onSubmit={submit} noValidate>
      {input('page', 'Page / Section')}
      <div>Status<Dropdown value={f.status} options={['Active', 'Inactive']} onChange={v => set('status', v)} /></div>
      <div className="SEOSeeting-wide">{input('title', 'Meta Title')}</div>
      <label className="SEOSeeting-wide">Meta Description ({f.description.length} / 160)
        <textarea className="SEOSeeting-control" value={f.description} onChange={e => set('description', e.target.value)} />
      </label>
      <div className="SEOSeeting-wide">{input('keywords', 'Keywords (comma separated)')}</div>
      {error && <p className="SEOSeeting-error SEOSeeting-wide" role="alert">{error}</p>}
      <footer className="SEOSeeting-wide">
        {item && <button type="button" className="SEOSeeting-btn is-light is-delete" onClick={() => sure ? (onDelete(item.id), onCancel?.()) : setSure(true)}>{sure ? 'Confirm delete' : 'Delete'}</button>}
        <button type="button" className="SEOSeeting-btn is-light" onClick={() => { setF(BLANK_ENTRY); setError(''); onCancel?.() }}>Cancel</button>
        <button type="submit" className="SEOSeeting-btn">{item ? 'Save changes' : 'Add SEO'}</button>
      </footer>
    </form>
  )
}

const SEOSeeting = ({ onSaveSettings }) => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [range, setRange] = useState([null, null])
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(5)
  const [editingItem, setEditingItem] = useState(null)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const filterRef = useRef(null)
  const formRef = useRef(null)
  useOutside(filterRef, () => setFilterOpen(false))

  useEffect(() => {
    let active = true
    setLoading(true)
    fetch(`${API_SEO}/entries`)
      .then(res => res.json())
      .then(json => {
        if (!active) return
        if (json?.success && Array.isArray(json.data)) {
          setItems(json.data.map(normalizeEntry))
        }
      })
      .catch(() => {
        if (active) setToast('Failed to load SEO entries')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const [from, to] = range
  const list = items.filter(x =>
    (status === 'All Status' || x.status === status) &&
    (!from || (midnight(x.date) >= from && midnight(x.date) <= (to || from))) &&
    `${x.page} ${x.title} ${x.keywords}`.toLowerCase().includes(search.trim().toLowerCase()))
  const count = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(page, count)
  const start = (current - 1) * size
  const rows = list.slice(start, start + size)

  const clearFilters = () => { setSearch(''); setStatus('All Status'); setRange([null, null]); setPage(1) }
  const save = async data => {
    try {
      const isEdit = Boolean(data.id)
      const res = await fetch(isEdit ? `${API_SEO}/entries/${data.id}` : `${API_SEO}/entries`, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Save failed')
      const savedEntry = normalizeEntry(json.data)
      if (isEdit) {
        setItems(all => all.map(x => x.id === savedEntry.id ? savedEntry : x))
      } else {
        setItems(all => [savedEntry, ...all])
        clearFilters()
      }
      setToast(isEdit ? 'Changes saved' : 'SEO details added')
      return true
    } catch (err) {
      setToast(err.message || 'Could not save SEO details')
      return false
    }
  }
  const remove = async id => {
    try {
      const res = await fetch(`${API_SEO}/entries/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Delete failed')
      setItems(all => all.filter(x => x.id !== id))
      setToast('SEO details deleted')
    } catch (err) {
      setToast(err.message || 'Could not delete SEO details')
    }
  }
  const toggleStatus = async item => {
    try {
      const res = await fetch(`${API_SEO}/entries/${item.id}/status`, { method: 'PATCH' })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Status update failed')
      const updated = normalizeEntry(json.data)
      setItems(all => all.map(y => y.id === updated.id ? updated : y))
      setToast('Status updated')
    } catch (err) {
      setToast(err.message || 'Could not update status')
    }
  }
  const exportCsv = () => {
    if (!list.length) return setToast('No entries to export')
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const lines = [['Page', 'Meta Title', 'Meta Description', 'Keywords', 'Status', 'Updated'], ...list.map(x => [x.page, x.title, x.description, x.keywords, x.status, day(x.date)])]
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'seo-details.csv'
    a.click()
    URL.revokeObjectURL(url)
    setToast(`Exported ${list.length} entries`)
  }

  return (
    <div className="SEOSeeting">
      <section className="SEOSeeting-card" ref={formRef}>
        <header className="SEOSeeting-header"><h2><Icon name="edit" />{editingItem ? 'Edit SEO Details' : 'Add SEO Details'}</h2></header>
        <div className="SEOSeeting-body" style={{ padding: '20px' }}>
          <EntryForm item={editingItem} items={items} onSave={save} onCancel={() => setEditingItem(null)} onDelete={remove} />
        </div>
      </section>

      <section className="SEOSeeting-card">
        <header className="SEOSeeting-header">
          <h2><Icon name="chart" />SEO Details</h2>
          <div>
            <label className="SEOSeeting-search"><Icon name="search" />
              <input aria-label="Search SEO details" placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </label>
            <div className="SEOSeeting-filter" ref={filterRef}>
              <button type="button" className="SEOSeeting-white" aria-expanded={filterOpen} onClick={() => setFilterOpen(!filterOpen)}><Icon name="filter" />Filter<Icon name="down" /></button>
              {filterOpen && (
                <div className="SEOSeeting-filterPanel">
                  <div>Status<Dropdown value={status} options={['All Status', 'Active', 'Inactive']} onChange={v => { setStatus(v); setPage(1) }} /></div>
                  <div>Last updated<DateRange value={range} onChange={v => { setRange(v); setPage(1) }} /></div>
                  <button type="button" className="SEOSeeting-btn is-light" onClick={clearFilters}>Clear filters</button>
                </div>
              )}
            </div>
            <button type="button" className="SEOSeeting-white" onClick={exportCsv}><Icon name="export" />Export</button>
            <button type="button" className="SEOSeeting-white" onClick={() => { setEditingItem(null); formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>+ Add SEO</button>
          </div>
        </header>
        <div className="SEOSeeting-scroll">
          <table className="SEOSeeting-table">
            <thead><tr>{['#', 'Page / Section', 'Meta Title', 'Meta Description', 'Keywords', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((x, i) => (
                <tr key={x.id}>
                  <td data-label="#">{start + i + 1}</td>
                  <td data-label="Page">{x.page}</td>
                  <td data-label="Meta Title">{x.title}</td>
                  <td data-label="Description"><div className="SEOSeeting-clip" title={x.description}>{x.description}</div></td>
                  <td data-label="Keywords">{x.keywords}</td>
                  <td data-label="Status">
                    <button type="button" role="switch" aria-checked={x.status === 'Active'} title="Click to toggle status"
                      className={`SEOSeeting-switch ${x.status === 'Active' ? 'is-on' : ''}`}
                      onClick={() => toggleStatus(x)}>
                      <span className="SEOSeeting-switchTrack" aria-hidden="true" />
                      <span>{x.status}</span>
                    </button>
                  </td>
                  <td data-label="Actions">
                    <div className="SEOSeeting-actions">
                      <button type="button" className="is-eye" aria-label={`View ${x.page}`} onClick={() => setModal({ type: 'view', item: x })}><Icon name="eye" /></button>
                      <button type="button" className="is-edit" aria-label={`Edit ${x.page}`} onClick={() => { setEditingItem(x); formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}><Icon name="edit" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="SEOSeeting-empty">{loading ? 'Loading SEO entries...' : 'No entries found. Clear the search or filters.'}</p>}
        </div>
        <div className="SEOSeeting-footer">
          <span>Showing {list.length ? start + 1 : 0} to {start + rows.length} of {list.length} entries</span>
          <div className="SEOSeeting-pager">
            <button type="button" aria-label="First page" disabled={current === 1} onClick={() => setPage(1)}>«</button>
            <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
            {Array.from({ length: count }, (_, i) => <button type="button" key={i} className={current === i + 1 ? 'is-current' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>)}
            <button type="button" aria-label="Next page" disabled={current === count} onClick={() => setPage(current + 1)}>›</button>
            <button type="button" aria-label="Last page" disabled={current === count} onClick={() => setPage(count)}>»</button>
            <Dropdown up value={size} options={[5, 10, 20, 50]} label={n => `${n} / page`} onChange={n => { setSize(n); setPage(1) }} />
          </div>
        </div>
      </section>

      {modal && modal.type === 'view' && (
        <Modal onClose={() => setModal(null)} title="Search result preview">
          {() => (
            <div className="SEOSeeting-body">
              <div className="SEOSeeting-google"><h4>{modal.item.title}</h4><p>{modal.item.description}</p></div>
              <p><b>Page:</b> {modal.item.page}<br /><b>Keywords:</b> {modal.item.keywords}<br /><b>Status:</b> {modal.item.status}<br /><b>Updated:</b> {day(modal.item.date)}</p>
            </div>
          )}
        </Modal>
      )}
      {toast && <div className="SEOSeeting-toast" role="status">{toast}</div>}
    </div>
  )
}

export default SEOSeeting