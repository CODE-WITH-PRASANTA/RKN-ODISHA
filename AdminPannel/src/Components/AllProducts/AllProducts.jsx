import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AllProducts.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const PRODUCTS_API = `${BASE_API}/products`
const PRODUCT_CATEGORIES_API = `${BASE_API}/product-categories?status=Active`
const STATUSES = ['Active', 'Inactive']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const PATHS = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  filter: 'M3 4h18l-7 8v7l-4 2v-9z',
  reset: 'M4 4v6h6M5 10a8 8 0 1 1-1 5',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  edit: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  down: 'M6 9l6 6 6-6',
  calendar: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',
}
const Icon = ({ name }) => (
  <svg className="AllProducts-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
)

const fmtDate = d => d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const fmtTime = d => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
const money = n => '₹' + Number(n).toLocaleString('en-IN')
const slug = s => s.split(' ')[0].toLowerCase()

const Thumb = ({ p }) => {
  const [bad, setBad] = useState(false)
  useEffect(() => setBad(false), [p.image])
  return p.image && !bad
    ? <img className="AllProducts-thumb" src={p.image} alt={p.title} onError={() => setBad(true)} />
    : <span className="AllProducts-thumb">{p.title[0]}</span>
}

const Dropdown = ({ value, options, onChange, label = v => v, up }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const close = e => !ref.current.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  return (
    <div className={`AllProducts-dropdown ${open ? 'is-open' : ''} ${up ? 'is-up' : ''}`} ref={ref}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) } }}>
      <button type="button" className="AllProducts-select" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{label(value)}</span><Icon name="down" />
      </button>
      <ul className="AllProducts-menu">
        {options.map(o => (
          <li key={o}>
            <button type="button" className={o === value ? 'is-selected' : ''}
              onClick={() => { onChange(o); setOpen(false) }}>{label(o)}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Calendar = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(new Date(value.getFullYear(), value.getMonth(), 1))
  const y = view.getFullYear(), m = view.getMonth()
  const pick = (yy, mm, dd) => {
    onChange(new Date(yy, mm, dd, value.getHours(), value.getMinutes()))
    setView(new Date(yy, mm, 1))
    setOpen(false)
  }
  const now = new Date()
  const years = Array.from({ length: 11 }, (_, i) => now.getFullYear() - 5 + i)
  return (
    <div className="AllProducts-calendar">
      <button type="button" className="AllProducts-select" onClick={() => setOpen(!open)}>
        <span>{fmtDate(value)}</span><Icon name="calendar" />
      </button>
      {open && (
        <div className="AllProducts-calendarPanel">
          <div className="AllProducts-calendarHead">
            <button type="button" aria-label="Previous month" onClick={() => setView(new Date(y, m - 1, 1))}>‹</button>
            <Dropdown value={m} options={MONTHS.map((_, i) => i)} label={i => MONTHS[i]} onChange={v => setView(new Date(y, v, 1))} />
            <Dropdown value={y} options={years} onChange={v => setView(new Date(v, m, 1))} />
            <button type="button" aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))}>›</button>
          </div>
          <div className="AllProducts-calendarGrid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <b key={d}>{d}</b>)}
            {Array.from({ length: view.getDay() }, (_, i) => <span key={'e' + i} />)}
            {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
              const d = new Date(y, m, i + 1).toDateString()
              return (
                <button type="button" key={i} onClick={() => pick(y, m, i + 1)}
                  className={d === value.toDateString() ? 'is-selected' : d === now.toDateString() ? 'is-today' : ''}>{i + 1}</button>
              )
            })}
          </div>
          <button type="button" className="AllProducts-today" onClick={() => pick(now.getFullYear(), now.getMonth(), now.getDate())}>Today</button>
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
    <div className={`AllProducts-overlay ${closing ? 'is-closing' : ''}`}
      onMouseDown={e => e.target === e.currentTarget && close()}
      onKeyDown={e => e.key === 'Escape' && close()}>
      <div className="AllProducts-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <header><h3>{title}</h3><button type="button" aria-label="Close" onClick={() => close()}>✕</button></header>
        {children(close)}
      </div>
    </div>
  )
}

const ProductForm = ({ product, close, onSave }) => {
  const [f, setF] = useState(product || { title: '', category: 'Books', price: '', discount: 0, stock: '', status: 'Active', date: new Date(), image: '' })
  const [error, setError] = useState('')
  const set = (k, v) => setF(old => ({ ...old, [k]: v }))
  const upload = e => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('image', reader.result)
    reader.readAsDataURL(file)
  }
  const submit = e => {
    e.preventDefault()
    if (!f.title.trim()) return setError('Enter a product title.')
    if (!(+f.price > 0)) return setError('Enter a price above 0.')
    if (f.stock === '' || +f.stock < 0) return setError('Enter the stock quantity.')
    if (+f.discount < 0 || +f.discount > 100) return setError('Discount must be 0 to 100.')
    close(() => onSave({ ...f, title: f.title.trim(), price: +f.price, stock: +f.stock, discount: +f.discount }))
  }
  const input = (k, text, type = 'number') => (
    <label>{text}<input type={type} min="0" value={f[k]} onChange={e => set(k, e.target.value)} /></label>
  )
  const time = `${String(f.date.getHours()).padStart(2, '0')}:${String(f.date.getMinutes()).padStart(2, '0')}`
  return (
    <form className="AllProducts-form" onSubmit={submit} noValidate>
      <div className="AllProducts-wide">{input('title', 'Product title', 'text')}</div>
      <div>Category<Dropdown value={f.category} options={CATEGORIES} onChange={v => set('category', v)} /></div>
      <div>Status<Dropdown value={f.status} options={STATUSES} onChange={v => set('status', v)} /></div>
      {input('price', 'Price (₹)')}
      {input('discount', 'Discount (%)')}
      {input('stock', 'Stock')}
      <label>Time<input type="time" value={time} onChange={e => {
        if (!e.target.value) return
        const d = new Date(f.date); d.setHours(...e.target.value.split(':').map(Number)); set('date', d)
      }} /></label>
      <div className="AllProducts-wide">Added on<Calendar value={f.date} onChange={v => set('date', v)} /></div>
      <label className="AllProducts-wide">Product image<input type="file" accept="image/*" onChange={upload} /></label>
      {error && <p className="AllProducts-error AllProducts-wide" role="alert">{error}</p>}
      <footer className="AllProducts-wide">
        <button type="button" className="AllProducts-btn is-light" onClick={() => close()}>Cancel</button>
        <button type="submit" className="AllProducts-btn">{product ? 'Save changes' : 'Add product'}</button>
      </footer>
    </form>
  )
}

const EMPTY = { category: 'All Categories', status: 'All Status', search: '' }

const AllProducts = () => {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [draft, setDraft] = useState(EMPTY)
  const [filters, setFilters] = useState(EMPTY)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  const [selected, setSelected] = useState([])
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([fetch(PRODUCTS_API), fetch(PRODUCT_CATEGORIES_API)])
        if (prodRes.ok) {
          const data = await prodRes.json()
          setProducts(
            data.map(p => ({
              ...p,
              stock: p.stock ?? 0,
              date: new Date(p.date || p.createdAt || Date.now()),
            }))
          )
        }
        if (catRes.ok) {
          const cats = await catRes.json()
          setCategories(cats.filter(c => c.status === 'Active').map(c => c.name))
        }
      } catch {
        setToast('Failed to load products')
      }
    }
    loadData()
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const list = products.filter(p =>
    (filters.category === EMPTY.category || p.category === filters.category) &&
    (filters.status === EMPTY.status || p.status === filters.status) &&
    p.title.toLowerCase().includes(filters.search.trim().toLowerCase()))
  const pages = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(page, pages)
  const start = (current - 1) * size
  const rows = list.slice(start, start + size)
  const allChecked = rows.length > 0 && rows.every(p => selected.includes(p.id))

  const apply = next => { setFilters(next); setPage(1); setSelected([]) }
  const reset = () => { setDraft(EMPTY); apply(EMPTY) }
  const save = data => {
    if (data.id) {
      setProducts(all => all.map(p => p.id === data.id ? data : p))
      setToast('Changes saved')
    } else {
      setProducts(all => [{ ...data, id: Date.now() }, ...all])
      reset()
      setToast('Product added')
    }
  }
  const toggleStatus = async product => {
    try {
      const res = await fetch(`${PRODUCTS_API}/${product.id}/status`, { method: 'PATCH' })
      const updated = await res.json()
      if (!res.ok) throw new Error(updated?.message || 'Status update failed')
      const nextStatus = updated.status === 'Inactive' ? 'Inactive' : 'Active'
      setProducts(all => all.map(p => p.id === product.id ? { ...p, status: nextStatus } : p))
      setToast(`${product.title} is now ${nextStatus.toLowerCase()}`)
    } catch {
      setToast('Failed to update status')
    }
  }
  const remove = async ids => {
    try {
      await Promise.all(ids.map(id => fetch(`${PRODUCTS_API}/${id}`, { method: 'DELETE' })))
      setProducts(all => all.filter(p => !ids.includes(p.id)))
      setSelected(s => s.filter(id => !ids.includes(id)))
      setToast('Product deleted')
    } catch {
      setToast('Failed to delete product')
    }
  }

  return (
    <div className="AllProducts">
      <div className="AllProducts-top">
        <nav>Home › <strong>All Products</strong></nav>
        <div>
          {selected.length > 0 && (
            <button className="AllProducts-btn is-light" onClick={() => setModal({ type: 'delete', ids: selected })}>Delete selected ({selected.length})</button>
          )}
          <button className="AllProducts-btn" onClick={() => navigate('/products/add')}>+ Add New</button>
        </div>
      </div>

      <div className="AllProducts-card">
        <form className="AllProducts-toolbar" onSubmit={e => { e.preventDefault(); apply(draft) }}>
          <Dropdown value={draft.category} options={[EMPTY.category, ...categories]} onChange={v => setDraft({ ...draft, category: v })} />
          <Dropdown value={draft.status} options={[EMPTY.status, ...STATUSES]} onChange={v => setDraft({ ...draft, status: v })} />
          <label className="AllProducts-search">
            <Icon name="search" />
            <input placeholder="Search products..." value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} />
          </label>
          <button type="submit" className="AllProducts-btn"><Icon name="filter" />Filter</button>
          <button type="button" className="AllProducts-btn is-light" onClick={reset}><Icon name="reset" />Reset</button>
        </form>

        <div className="AllProducts-scroll">
          <table className="AllProducts-table">
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="Select all" checked={allChecked}
                  onChange={() => setSelected(allChecked ? [] : rows.map(p => p.id))} /></th>
                {['#', 'Product Image', 'Product Title', 'Category', 'Price', 'Discount', 'Stock', 'Status', 'Added On', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => (
                <tr key={p.id}>
                  <td><input type="checkbox" aria-label={`Select ${p.title}`} checked={selected.includes(p.id)}
                    onChange={() => setSelected(s => s.includes(p.id) ? s.filter(x => x !== p.id) : [...s, p.id])} /></td>
                  <td data-label="#">{start + i + 1}</td>
                  <td data-label="Image"><Thumb p={p} /></td>
                  <td data-label="Title" className="AllProducts-title">{p.title}</td>
                  <td data-label="Category"><span className={`AllProducts-tag is-${slug(p.category)}`}>{p.category}</span></td>
                  <td data-label="Price">{money(p.price)}</td>
                  <td data-label="Discount"><span className="AllProducts-tag is-discount">{p.discount}%</span></td>
                  <td data-label="Stock">{p.stock}</td>
                  <td data-label="Status">
                    <button type="button" role="switch" aria-checked={p.status === 'Active'} title="Click to toggle status"
                      className={`AllProducts-switch ${p.status === 'Active' ? 'is-on' : ''}`}
                      onClick={() => toggleStatus(p)}>
                      <span className="AllProducts-switchTrack" aria-hidden="true" />
                      <span>{p.status}</span>
                    </button>
                  </td>
                  <td data-label="Added On" className="AllProducts-date">{fmtDate(p.date)}<br />{fmtTime(p.date)}</td>
                  <td data-label="Actions">
                    <div className="AllProducts-actions">
                      <button className="is-eye" aria-label={`view ${p.title}`}
                        onClick={() => setModal({ type: 'view', product: p, ids: [p.id] })}><Icon name="eye" /></button>
                      <button className="is-edit" aria-label={`Edit ${p.title}`}
                        onClick={() => navigate(`/products/add?edit=${p.id}`, { state: { product: p } })}><Icon name="edit" /></button>
                      <button className="is-trash" aria-label={`delete ${p.title}`}
                        onClick={() => setModal({ type: 'delete', product: p, ids: [p.id] })}><Icon name="trash" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="AllProducts-empty">No products found. Press Reset to clear the filters.</p>}
        </div>

        <div className="AllProducts-footer">
          <span>Showing {list.length ? start + 1 : 0} to {start + rows.length} of {list.length} products</span>
          <div className="AllProducts-pager">
            <button disabled={current === 1} onClick={() => setPage(1)} aria-label="First page">«</button>
            <button disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Previous page">‹</button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} className={current === i + 1 ? 'is-current' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
            <button disabled={current === pages} onClick={() => setPage(current + 1)} aria-label="Next page">›</button>
            <button disabled={current === pages} onClick={() => setPage(pages)} aria-label="Last page">»</button>
            <Dropdown up value={size} options={[5, 10, 20, 50]} label={n => `${n} / page`} onChange={n => { setSize(n); setPage(1) }} />
          </div>
        </div>
      </div>

      {modal && (
        <Modal onClose={() => setModal(null)}
          title={modal.type === 'view' ? 'Product details' : modal.type === 'delete' ? 'Delete product' : modal.product ? 'Edit product' : 'Add new product'}>
          {close => modal.type === 'form' ? <ProductForm product={modal.product} close={close} onSave={save} />
            : modal.type === 'view' ? (
              <div className="AllProducts-view">
                <Thumb p={modal.product} />
                <h4>{modal.product.title}</h4>
                <dl>
                  {[['Category', modal.product.category], ['Price', money(modal.product.price)], ['Discount', modal.product.discount + '%'],
                    ['Stock', modal.product.stock], ['Status', modal.product.status], ['Added on', `${fmtDate(modal.product.date)}, ${fmtTime(modal.product.date)}`]]
                    .map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
              </div>
            ) : (
              <div className="AllProducts-form">
                <p className="AllProducts-wide">Delete {modal.product ? `“${modal.product.title}”` : `${modal.ids.length} selected products`}? This cannot be undone.</p>
                <footer className="AllProducts-wide">
                  <button className="AllProducts-btn is-light" onClick={() => close()}>Cancel</button>
                  <button className="AllProducts-btn" onClick={() => close(() => remove(modal.ids))}>Delete</button>
                </footer>
              </div>
            )}
        </Modal>
      )}
      {toast && <div className="AllProducts-toast" role="status">{toast}</div>}
    </div>
  )
}

export default AllProducts