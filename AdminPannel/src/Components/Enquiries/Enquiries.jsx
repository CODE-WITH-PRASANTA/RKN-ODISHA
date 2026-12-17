import React, { useEffect, useRef, useState } from 'react'
import './Enquiries.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const ENQUIRIES_API = `${BASE_API}/enquiries`

const CATEGORIES = ['Product', 'General', 'Support', 'Business', 'Other']
const STATUSES = ['New', 'Replied', 'In Progress', 'Resolved']

const mapEnquiryRow = (q) => ({
  id: q._id || q.id,
  name: q.name || '',
  email: q.email || '',
  phone: q.phone || '',
  category: q.category || 'General',
  status: q.status || 'New',
  message: q.message || '',
  date: new Date(q.createdAt || q.date || Date.now()),
  avatar: '',
})

const day = d => d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const time = d => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate())

const PATHS = {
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
const Icon = ({ name }) => <svg className="Enquiries-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
const MARKS = { New: '✓ ', Replied: '✓ ', Resolved: '✓ ', 'In Progress': '◷ ' }
const Tag = ({ value }) => <span className={`Enquiries-tag is-${value.split(' ').pop().toLowerCase()}`}>{MARKS[value]}{value}</span>
const Avatar = ({ item }) => {
  const [bad, setBad] = useState(false)
  return item.avatar && !bad
    ? <img className="Enquiries-avatar" src={item.avatar} alt="" onError={() => setBad(true)} />
    : <span className="Enquiries-avatar">{item.name[0]}</span>
}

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
    <div ref={ref} className={`Enquiries-dropdown ${open ? 'is-open' : ''} ${up ? 'is-up' : ''}`}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) } }}>
      <button type="button" className="Enquiries-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{label(value)}</span><Icon name="down" />
      </button>
      <ul className="Enquiries-menu">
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
    <div className="Enquiries-calendar">
      <div className="Enquiries-calendarHead">
        <button type="button" aria-label="Previous year" onClick={() => jump(-1, 0)}>«</button>
        <button type="button" aria-label="Previous month" onClick={() => jump(0, -1)}>‹</button>
        <strong>{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
        <button type="button" aria-label="Next month" onClick={() => jump(0, 1)}>›</button>
        <button type="button" aria-label="Next year" onClick={() => jump(1, 0)}>»</button>
      </div>
      <div className="Enquiries-days">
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
    <div className="Enquiries-range" ref={ref} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="Enquiries-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calendar" />
        <span>{start ? `${day(start)}${end ? ' - ' + day(end) : ''}` : 'Select Date Range'}</span>
      </button>
      {open && (
        <div className="Enquiries-popover">
          <Calendar key={start ? +start : 0} start={start} end={end} onPick={pick} />
          <div className="Enquiries-presets">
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
    <div className={`Enquiries-overlay ${closing ? 'is-closing' : ''}`} onMouseDown={e => e.target === e.currentTarget && close()} onKeyDown={e => e.key === 'Escape' && close()}>
      <div className="Enquiries-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <header><h3>{title}</h3><button type="button" aria-label="Close" onClick={() => close()}>✕</button></header>
        {children(close)}
      </div>
    </div>
  )
}

const EnquiryForm = ({ item, close, onSave }) => {
  const [f, setF] = useState(item || { name: '', email: '', phone: '', category: 'General', status: 'New', date: new Date(), message: '' })
  const [error, setError] = useState('')
  const set = (key, value) => setF(old => ({ ...old, [key]: value }))
  const submit = e => {
    e.preventDefault()
    if (!f.name.trim()) return setError('Enter the name.')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address.')
    const digits = f.phone.replace(/\D/g, '')
    if (!/^[+\d\s-]+$/.test(f.phone) || digits.length < 10 || digits.length > 15) return setError('Enter a valid phone number.')
    if (!f.message.trim()) return setError('Enter the message.')
    close(() => onSave({ ...f, name: f.name.trim(), message: f.message.trim() }))
  }
  const input = (key, text, type = 'text') => (
    <label>{text}<input className="Enquiries-control" type={type} value={f[key]} onChange={e => set(key, e.target.value)} /></label>
  )
  return (
    <form className="Enquiries-form" onSubmit={submit} noValidate>
      {input('name', 'Name')}
      {input('email', 'Email', 'email')}
      {input('phone', 'Phone', 'tel')}
      <div>Category<Dropdown value={f.category} options={CATEGORIES} onChange={v => set('category', v)} /></div>
      <div className="Enquiries-wide">Status<Dropdown value={f.status} options={STATUSES} onChange={v => set('status', v)} /></div>
      <div className="Enquiries-wide">Date: {day(f.date)}
        <Calendar start={f.date} onPick={d => { d.setHours(f.date.getHours(), f.date.getMinutes()); set('date', d) }} />
      </div>
      <label className="Enquiries-wide">Message<textarea className="Enquiries-control" value={f.message} onChange={e => set('message', e.target.value)} /></label>
      {error && <p className="Enquiries-error Enquiries-wide" role="alert">{error}</p>}
      <footer className="Enquiries-wide">
        <button type="button" className="Enquiries-btn is-light" onClick={() => close()}>Cancel</button>
        <button type="submit" className="Enquiries-btn">{item ? 'Save changes' : 'Add enquiry'}</button>
      </footer>
    </form>
  )
}

const EMPTY = { status: 'All Status', category: 'All Categories', range: [null, null], search: '' }

const Enquiries = () => {
  const [enquiries, setEnquiries] = useState([])
  const [draft, setDraft] = useState(EMPTY)
  const [filters, setFilters] = useState(EMPTY)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  const [selected, setSelected] = useState([])
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    fetch(ENQUIRIES_API)
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json?.data)) {
          setEnquiries(json.data.map(mapEnquiryRow))
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const [from, to] = filters.range
  const query = filters.search.trim().toLowerCase()
  const list = enquiries.filter(q =>
    (filters.status === EMPTY.status || q.status === filters.status) &&
    (filters.category === EMPTY.category || q.category === filters.category) &&
    (!from || (midnight(q.date) >= from && midnight(q.date) <= (to || from))) &&
    `${q.name} ${q.email} ${q.phone} ${q.message}`.toLowerCase().includes(query))
  const pages = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(page, pages)
  const start = (current - 1) * size
  const rows = list.slice(start, start + size)
  const allChecked = rows.length > 0 && rows.every(q => selected.includes(q.id))

  const apply = next => { setFilters(next); setPage(1); setSelected([]) }
  const reset = () => { setDraft(EMPTY); apply(EMPTY) }
  const save = async (data) => {
    try {
      const isEdit = Boolean(data.id)
      const res = await fetch(isEdit ? `${ENQUIRIES_API}/${data.id}` : ENQUIRIES_API, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          category: data.category,
          status: data.status,
          message: data.message,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json?.data) throw new Error(json?.message || 'Failed to save enquiry')
      const saved = mapEnquiryRow(json.data)
      if (isEdit) {
        setEnquiries((all) => all.map((q) => (q.id === saved.id ? saved : q)))
      } else {
        setEnquiries((all) => [saved, ...all])
        reset()
      }
      setToast(isEdit ? 'Changes saved' : 'Enquiry added')
    } catch (err) {
      setToast(err.message || 'Failed to save enquiry')
    }
  }
  const remove = async (id) => {
    try {
      const res = await fetch(`${ENQUIRIES_API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete enquiry')
      setEnquiries((all) => all.filter((q) => q.id !== id))
      setSelected((s) => s.filter((x) => x !== id))
      setToast('Enquiry deleted')
    } catch (err) {
      setToast(err.message || 'Failed to delete enquiry')
    }
  }
  const exportCsv = () => {
    const data = selected.length ? list.filter(q => selected.includes(q.id)) : list
    if (!data.length) return setToast('No enquiries to export')
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const lines = [['Name', 'Email', 'Phone', 'Category', 'Message', 'Date', 'Status'],
      ...data.map(q => [q.name, q.email, q.phone.replace(/^\+/, ''), q.category, q.message, `${day(q.date)} ${time(q.date)}`, q.status])]
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'enquiries.csv'
    a.click()
    URL.revokeObjectURL(url)
    setToast(`Exported ${data.length} enquiries`)
  }

  return (
    <div className="Enquiries">
      <form className="Enquiries-filters" onSubmit={e => { e.preventDefault(); apply(draft) }}>
        <div>Enquiry Status<Dropdown value={draft.status} options={[EMPTY.status, ...STATUSES]} onChange={v => setDraft({ ...draft, status: v })} /></div>
        <div>Category<Dropdown value={draft.category} options={[EMPTY.category, ...CATEGORIES]} onChange={v => setDraft({ ...draft, category: v })} /></div>
        <div>Date Range<DateRange value={draft.range} onChange={v => setDraft(d => ({ ...d, range: v }))} /></div>
        <label className="Enquiries-search"><Icon name="search" />
          <input placeholder="Search enquiries..." aria-label="Search enquiries" value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} />
        </label>
        <div className="Enquiries-buttons">
          <button type="submit" className="Enquiries-btn"><Icon name="filter" />Filter</button>
          <button type="button" className="Enquiries-btn is-light" onClick={reset}><Icon name="reset" />Reset</button>
        </div>
      </form>

      <section className="Enquiries-card">
        <header className="Enquiries-header">
          <h2><Icon name="list" />All Enquiries</h2>
          <div>
            <button type="button" className="Enquiries-white" onClick={() => setModal({ type: 'form' })}>+ Add Enquiry</button>
            <button type="button" className="Enquiries-white" onClick={exportCsv}><Icon name="export" />Export Enquiries</button>
          </div>
        </header>
        <div className="Enquiries-scroll">
          <table className="Enquiries-table">
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="Select all" checked={allChecked} onChange={() => setSelected(allChecked ? [] : rows.map(q => q.id))} /></th>
                {['#', 'Name', 'Email', 'Phone', 'Category', 'Message', 'Date & Time', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((q, i) => (
                <tr key={q.id}>
                  <td><input type="checkbox" aria-label={`Select ${q.name}`} checked={selected.includes(q.id)}
                    onChange={() => setSelected(s => s.includes(q.id) ? s.filter(x => x !== q.id) : [...s, q.id])} /></td>
                  <td data-label="#">{start + i + 1}</td>
                  <td data-label="Name"><div className="Enquiries-person"><Avatar item={q} />{q.name}</div></td>
                  <td data-label="Email">{q.email}</td>
                  <td data-label="Phone">{q.phone}</td>
                  <td data-label="Category"><Tag value={q.category} /></td>
                  <td data-label="Message"><div className="Enquiries-message">{q.message}</div></td>
                  <td data-label="Date & Time"><div>{day(q.date)}<br />{time(q.date)}</div></td>
                  <td data-label="Status"><Tag value={q.status} /></td>
                  <td data-label="Actions">
                    <div className="Enquiries-actions">
                      {[['view', 'eye'], ['form', 'edit'], ['delete', 'trash']].map(([type, icon]) => (
                        <button type="button" key={type} className={`is-${icon}`} aria-label={`${type === 'form' ? 'Edit' : type} enquiry from ${q.name}`} onClick={() => setModal({ type, item: q })}><Icon name={icon} /></button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="Enquiries-empty">No enquiries found. Press Reset to clear the filters.</p>}
        </div>
        <div className="Enquiries-footer">
          <span>Showing {list.length ? start + 1 : 0} to {start + rows.length} of {list.length} enquiries</span>
          <div className="Enquiries-pager">
            <button type="button" aria-label="First page" disabled={current === 1} onClick={() => setPage(1)}>«</button>
            <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
            {Array.from({ length: pages }, (_, i) => <button type="button" key={i} className={current === i + 1 ? 'is-current' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>)}
            <button type="button" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}>›</button>
            <button type="button" aria-label="Last page" disabled={current === pages} onClick={() => setPage(pages)}>»</button>
            <Dropdown up value={size} options={[5, 10, 20, 50]} label={n => `${n} / page`} onChange={n => { setSize(n); setPage(1) }} />
          </div>
        </div>
      </section>

      {modal && (
        <Modal onClose={() => setModal(null)} title={modal.type === 'view' ? 'Enquiry details' : modal.type === 'delete' ? 'Delete enquiry' : modal.item ? 'Edit enquiry' : 'Add new enquiry'}>
          {close => modal.type === 'form' ? <EnquiryForm item={modal.item} close={close} onSave={save} />
            : modal.type === 'delete' ? (
              <div className="Enquiries-body">
                <p>Delete the enquiry from {modal.item.name}? This cannot be undone.</p>
                <footer>
                  <button type="button" className="Enquiries-btn is-light" onClick={() => close()}>Cancel</button>
                  <button type="button" className="Enquiries-btn" onClick={() => close(() => remove(modal.item.id))}>Delete</button>
                </footer>
              </div>
            ) : (
              <div className="Enquiries-body">
                <div className="Enquiries-person"><Avatar item={modal.item} />{modal.item.name}</div>
                <p>{modal.item.email}<br />{modal.item.phone}<br />{day(modal.item.date)} at {time(modal.item.date)}</p>
                <p><Tag value={modal.item.category} /> <Tag value={modal.item.status} /></p>
                <p className="Enquiries-quote">{modal.item.message}</p>
                <footer><a className="Enquiries-btn" href={`mailto:${modal.item.email}?subject=Re: your enquiry`}>Reply by email</a></footer>
              </div>
            )}
        </Modal>
      )}
      {toast && <div className="Enquiries-toast" role="status">{toast}</div>}
    </div>
  )
}

export default Enquiries