import React, { useEffect, useRef, useState } from 'react'
import './Orders.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const PAYMENTS = ['Paid']
const STATUSES = ['Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled']
const MARKS = {
  Paid: '✓',
  Delivered: '✓',
  Failed: '✕',
  Cancelled: '✕',
  Processing: '◈',
  Shipped: '⬢',
  'Out for Delivery': '▸',
  Pending: '•',
}

const mapApiOrder = (o) => ({
  _id: o._id || o.id,
  id: o.orderNumber || `#RKN${String(o._id || o.id || '').slice(-6).toUpperCase()}`,
  name: o.customerName || o.userId?.name || 'Customer',
  email: o.customerEmail || o.userId?.email || '',
  avatar: o.userId?.profilePicture || '',
  payment: o.paymentStatus || 'Pending',
  status: o.status || 'Pending',
  date: new Date(o.createdAt || Date.now()),
  totalAmount: o.total,
  shippingAddress: o.shippingAddress || {},
  razorpayPaymentId: o.razorpayPaymentId || '',
  tracking: {
    nearestHub: o.tracking?.nearestHub || '',
    expectedDate: o.tracking?.expectedDate || '',
    speedPostId: o.tracking?.speedPostId || '',
    deliveryBoyName: o.tracking?.deliveryBoyName || '',
  },
  items: (o.items || []).map((i) => ({
    title: i.name || i.title || 'Item',
    qty: Number(i.quantity || i.qty || 1),
    price: Number(i.price || 0),
  })),
})

const total = o => o.totalAmount != null ? Number(o.totalAmount) : o.items.reduce((sum, i) => sum + i.qty * i.price, 0)
const count = o => o.items.reduce((sum, i) => sum + Number(i.qty), 0)
const money = n => '₹' + n.toLocaleString('en-IN')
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
const Icon = ({ name }) => <svg className="Orders-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
const Tag = ({ value }) => (
  <span className={`Orders-tag is-${String(value || '').toLowerCase().replace(/\s+/g, '-')}`}>
    {MARKS[value] || ''} {value}
  </span>
)
const Avatar = ({ order }) => {
  const [bad, setBad] = useState(false)
  return order.avatar && !bad
    ? <img className="Orders-avatar" src={order.avatar} alt="" onError={() => setBad(true)} />
    : <span className="Orders-avatar">{order.name[0]}</span>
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
    <div ref={ref} className={`Orders-dropdown ${open ? 'is-open' : ''} ${up ? 'is-up' : ''}`}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) } }}>
      <button type="button" className="Orders-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{label(value)}</span><Icon name="down" />
      </button>
      <ul className="Orders-menu">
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
    <div className="Orders-calendar">
      <div className="Orders-calendarHead">
        <button type="button" aria-label="Previous year" onClick={() => jump(-1, 0)}>«</button>
        <button type="button" aria-label="Previous month" onClick={() => jump(0, -1)}>‹</button>
        <strong>{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
        <button type="button" aria-label="Next month" onClick={() => jump(0, 1)}>›</button>
        <button type="button" aria-label="Next year" onClick={() => jump(1, 0)}>»</button>
      </div>
      <div className="Orders-days">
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
    <div className="Orders-range" ref={ref} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="Orders-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calendar" />
        <span>{start ? `${day(start)}${end ? ' - ' + day(end) : ''}` : 'Select Date Range'}</span>
      </button>
      {open && (
        <div className="Orders-popover">
          <Calendar key={start ? +start : 0} start={start} end={end} onPick={pick} />
          <div className="Orders-presets">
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
    <div className={`Orders-overlay ${closing ? 'is-closing' : ''}`} onMouseDown={e => e.target === e.currentTarget && close()} onKeyDown={e => e.key === 'Escape' && close()}>
      <div className="Orders-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <header><h3>{title}</h3><button type="button" aria-label="Close" onClick={() => close()}>✕</button></header>
        {children(close)}
      </div>
    </div>
  )
}

const OrderForm = ({ order, close, onSave }) => {
  const [f, setF] = useState(order || { name: '', email: '', payment: 'Paid', status: 'Pending', date: new Date(), items: [{ title: '', qty: 1, price: '' }] })
  const [error, setError] = useState('')
  const set = (key, value) => setF(old => ({ ...old, [key]: value }))
  const setItem = (index, key, value) => set('items', f.items.map((item, i) => i === index ? { ...item, [key]: value } : item))
  const submit = e => {
    e.preventDefault()
    if (!f.name.trim()) return setError('Enter the customer name.')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Enter a valid email address.')
    if (f.items.some(i => !i.title.trim() || !Number.isInteger(+i.qty) || +i.qty < 1 || !(+i.price > 0))) return setError('Each item needs a name, a whole quantity and a price.')
    close(() => onSave({ ...f, items: f.items.map(i => ({ title: i.title.trim(), qty: +i.qty, price: +i.price })) }))
  }
  return (
    <form className="Orders-form" onSubmit={submit} noValidate>
      <label>Customer name<input className="Orders-control" value={f.name} onChange={e => set('name', e.target.value)} /></label>
      <label>Email<input className="Orders-control" type="email" value={f.email} onChange={e => set('email', e.target.value)} /></label>
      <div>Payment status<Dropdown value={f.payment} options={PAYMENTS} onChange={v => set('payment', v)} /></div>
      <div>Order status<Dropdown value={f.status} options={STATUSES} onChange={v => set('status', v)} /></div>
      <div className="Orders-wide">Order date: {day(f.date)}
        <Calendar start={f.date} onPick={d => { d.setHours(f.date.getHours(), f.date.getMinutes()); set('date', d) }} />
      </div>
      <div className="Orders-wide">Items (name, quantity, price)
        {f.items.map((item, i) => (
          <div className="Orders-itemRow" key={i}>
            {['title', 'qty', 'price'].map(key => <input key={key} className="Orders-control" aria-label={key} placeholder={key === 'title' ? 'Item name' : key === 'qty' ? 'Qty' : 'Price'}
              type={key === 'title' ? 'text' : 'number'} min="1" value={item[key]} onChange={e => setItem(i, key, e.target.value)} />)}
            <button type="button" aria-label="Remove item" disabled={f.items.length === 1} onClick={() => set('items', f.items.filter((_, x) => x !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="Orders-link" onClick={() => set('items', [...f.items, { title: '', qty: 1, price: '' }])}>+ Add item</button>
      </div>
      {error && <p className="Orders-error Orders-wide" role="alert">{error}</p>}
      <footer className="Orders-wide">
        <button type="button" className="Orders-btn is-light" onClick={() => close()}>Cancel</button>
        <button type="submit" className="Orders-btn">{order ? 'Save changes' : 'Add order'}</button>
      </footer>
    </form>
  )
}

const MODAL_STATUSES = ['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled']

const StatusForm = ({ order, close, onSave }) => {
  const initialStatus = MODAL_STATUSES.includes(order?.status) ? order.status : 'Shipped'
  const [status, setStatus] = useState(initialStatus)
  const [tracking, setTracking] = useState({
    nearestHub: order?.tracking?.nearestHub || '',
    expectedDate: order?.tracking?.expectedDate || '',
    speedPostId: order?.tracking?.speedPostId || '',
    deliveryBoyName: order?.tracking?.deliveryBoyName || '',
  })
  const [error, setError] = useState('')

  const setTrack = (key, val) => setTracking(t => ({ ...t, [key]: val }))

  const submit = e => {
    e.preventDefault()
    if (status === 'Shipped') {
      if (!tracking.nearestHub.trim()) return setError('Enter the nearest hub.')
      if (!tracking.expectedDate.trim()) return setError('Select the expected delivery date.')
      if (!tracking.speedPostId.trim()) return setError('Enter the Speed Post ID.')
    }
    if (status === 'Out for Delivery' && !tracking.deliveryBoyName.trim()) {
      return setError('Enter the delivery boy name.')
    }
    setError('')
    close(() => onSave({ orderId: order._id, status, tracking }))
  }

  return (
    <form className="Orders-statusForm" onSubmit={submit} noValidate>
      <div className="Orders-statusMeta">
        <span>Order: <strong>{order.id}</strong></span>
        <span>Customer: <strong>{order.name}</strong></span>
      </div>

      <div className="Orders-wide">
        <span className="Orders-fieldLabel">Select Next Status</span>
        <div className="Orders-statusPills" role="radiogroup" aria-label="Order Status">
          {MODAL_STATUSES.map(s => (
            <button
              key={s}
              type="button"
              className={`Orders-statusPill ${status === s ? 'is-active' : ''}`}
              onClick={() => { setStatus(s); setError('') }}
            >
              {MARKS[s] || ''} {s}
            </button>
          ))}
        </div>
      </div>

      {status === 'Shipped' && (
        <div className="Orders-statusFields Orders-wide">
          <label>
            <span>Nearest Hub *</span>
            <input
              className="Orders-control"
              placeholder="e.g. Bhubaneswar Hub"
              value={tracking.nearestHub}
              onChange={e => setTrack('nearestHub', e.target.value)}
            />
          </label>
          <label>
            <span>Expected Date *</span>
            <input
              type="date"
              className="Orders-control"
              value={tracking.expectedDate}
              onChange={e => setTrack('expectedDate', e.target.value)}
            />
          </label>
          <label className="Orders-wide">
            <span>Speed Post ID *</span>
            <input
              className="Orders-control"
              placeholder="e.g. EM123456789IN"
              value={tracking.speedPostId}
              onChange={e => setTrack('speedPostId', e.target.value)}
            />
          </label>
        </div>
      )}

      {status === 'Out for Delivery' && (
        <div className="Orders-statusFields Orders-wide">
          <label className="Orders-wide">
            <span>Delivery Boy Name *</span>
            <input
              className="Orders-control"
              placeholder="Enter delivery boy name"
              value={tracking.deliveryBoyName}
              onChange={e => setTrack('deliveryBoyName', e.target.value)}
            />
          </label>
        </div>
      )}

      {status === 'Delivered' && (
        <p className="Orders-deliveredNote Orders-wide">
          ✓ This order will be marked as <strong>Delivered</strong>.
        </p>
      )}

      {error && <p className="Orders-error Orders-wide" role="alert">{error}</p>}

      <footer className="Orders-wide">
        <button type="button" className="Orders-btn is-light" onClick={() => close()}>Cancel</button>
        <button type="submit" className="Orders-btn">Update Status</button>
      </footer>
    </form>
  )
}

const EMPTY = { status: 'All Statuses', payment: 'All Payments', range: [null, null], search: '' }

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState(EMPTY)
  const [filters, setFilters] = useState(EMPTY)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  const [selected, setSelected] = useState([])
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    fetch(`${API_BASE}/orders`)
      .then(r => r.json())
      .then(json => {
        if (active && Array.isArray(json?.data)) {
          setOrders(json.data.filter(o => o.paymentStatus === 'Paid').map(mapApiOrder))
        }
      })
      .catch(() => {
        if (active) setToast('Failed to load orders')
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

  const [from, to] = filters.range
  const query = filters.search.trim().toLowerCase()
  const list = orders.filter(o =>
    (filters.status === EMPTY.status || o.status === filters.status) &&
    (filters.payment === EMPTY.payment || o.payment === filters.payment) &&
    (!from || (midnight(o.date) >= from && midnight(o.date) <= (to || from))) &&
    `${o.id} ${o.name} ${o.email}`.toLowerCase().includes(query))
  const pages = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(page, pages)
  const start = (current - 1) * size
  const rows = list.slice(start, start + size)
  const allChecked = rows.length > 0 && rows.every(o => selected.includes(o.id))

  const apply = next => { setFilters(next); setPage(1); setSelected([]) }
  const reset = () => { setDraft(EMPTY); apply(EMPTY) }
  const updateStatus = async ({ orderId, status, tracking }) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, tracking }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Update failed')
      const updated = mapApiOrder(json.data)
      setOrders(all => all.map(o => o._id === updated._id ? updated : o))
      setToast(`Order marked as ${updated.status}`)
    } catch (err) {
      setToast(err?.message || 'Failed to update status')
    }
  }
  const remove = async order => {
    const targetId = order?._id || order
    if (order?._id) {
      try {
        const res = await fetch(`${API_BASE}/orders/${order._id}`, { method: 'DELETE' })
        const json = await res.json()
        if (!res.ok || !json?.success) throw new Error(json?.message || 'Delete failed')
      } catch (err) {
        setToast(err?.message || 'Failed to delete order')
        return
      }
    }
    setOrders(all => all.filter(o => (o._id || o.id) !== targetId))
    setSelected(s => s.filter(x => x !== order?.id))
    setToast('Order deleted')
  }
  const titles = { view: 'Order details', items: 'Order items', delete: 'Delete order', status: 'Update Order Status' }

  return (
    <div className="Orders">
      <form className="Orders-filters" onSubmit={e => { e.preventDefault(); apply(draft) }}>
        <div>Order Status<Dropdown value={draft.status} options={[EMPTY.status, ...STATUSES]} onChange={v => setDraft({ ...draft, status: v })} /></div>
        <div>Payment Status<Dropdown value={draft.payment} options={[EMPTY.payment, ...PAYMENTS]} onChange={v => setDraft({ ...draft, payment: v })} /></div>
        <div>Date Range<DateRange value={draft.range} onChange={v => setDraft(d => ({ ...d, range: v }))} /></div>
        <label className="Orders-search"><Icon name="search" />
          <input placeholder="Search orders..." aria-label="Search orders" value={draft.search} onChange={e => setDraft({ ...draft, search: e.target.value })} />
        </label>
        <button type="submit" className="Orders-btn"><Icon name="filter" />Filter</button>
        <button type="button" className="Orders-btn is-light" onClick={reset}><Icon name="reset" />Reset</button>
      </form>

      <section className="Orders-card">
        <header className="Orders-header">
          <h2><Icon name="list" />All Orders</h2>
        </header>
        <div className="Orders-scroll">
          <table className="Orders-table">
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="Select all" checked={allChecked} onChange={() => setSelected(allChecked ? [] : rows.map(o => o.id))} /></th>
                {['#', 'Order ID', 'Customer', 'Items', 'Total Amount', 'Payment Status', 'Order Status', 'Order Date', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((o, i) => (
                <tr key={o.id}>
                  <td><input type="checkbox" aria-label={`Select ${o.id}`} checked={selected.includes(o.id)}
                    onChange={() => setSelected(s => s.includes(o.id) ? s.filter(x => x !== o.id) : [...s, o.id])} /></td>
                  <td data-label="#">{start + i + 1}</td>
                  <td data-label="Order ID">{o.id}</td>
                  <td data-label="Customer"><div className="Orders-customer"><Avatar order={o} /><div>{o.name}<small>{o.email}</small></div></div></td>
                  <td data-label="Items"><div>{count(o)} {count(o) === 1 ? 'item' : 'items'}<br />
                    <button type="button" className="Orders-link" onClick={() => setModal({ type: 'items', order: o })}>View</button></div></td>
                  <td data-label="Total Amount">{money(total(o))}</td>
                  <td data-label="Payment"><Tag value={o.payment} /></td>
                  <td data-label="Status">
                    <button
                      type="button"
                      className="Orders-statusBtn"
                      title="Click to update order status"
                      onClick={() => setModal({ type: 'status', order: o })}
                    >
                      <Tag value={o.status} />
                    </button>
                  </td>
                  <td data-label="Order Date"><div>{day(o.date)}<br />{time(o.date)}</div></td>
                  <td data-label="Actions">
                    <div className="Orders-actions">
                      {[['view', 'eye'], ['delete', 'trash']].map(([type, icon]) => (
                        <button type="button" key={type} className={`is-${icon}`} aria-label={`${type} ${o.id}`} onClick={() => setModal({ type, order: o })}><Icon name={icon} /></button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading ? (
            <p className="Orders-empty">Loading orders...</p>
          ) : !rows.length && <p className="Orders-empty">No orders found. Press Reset to clear the filters.</p>}
        </div>
        <div className="Orders-footer">
          <span>Showing {list.length ? start + 1 : 0} to {start + rows.length} of {list.length} orders</span>
          <div className="Orders-pager">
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
        <Modal onClose={() => setModal(null)} title={titles[modal.type] || 'Order'}>
          {close => modal.type === 'status' ? <StatusForm order={modal.order} close={close} onSave={updateStatus} />
            : modal.type === 'delete' ? (
              <div className="Orders-body">
                <p>Delete order {modal.order.id} for {modal.order.name}? This cannot be undone.</p>
                <footer>
                  <button type="button" className="Orders-btn is-light" onClick={() => close()}>Cancel</button>
                  <button type="button" className="Orders-btn" onClick={() => close(() => remove(modal.order))}>Delete</button>
                </footer>
              </div>
            ) : (
              <div className="Orders-body">
                {modal.type === 'view' && <>
                  <div className="Orders-customer"><Avatar order={modal.order} /><div>{modal.order.name}<small>{modal.order.email}</small></div></div>
                  <p>{modal.order.id}, {day(modal.order.date)} at {time(modal.order.date)}</p>
                  <p><Tag value={modal.order.payment} /> <Tag value={modal.order.status} /></p>
                  {(modal.order.tracking?.nearestHub || modal.order.tracking?.speedPostId || modal.order.tracking?.deliveryBoyName) && (
                    <div className="Orders-trackingBox">
                      {modal.order.tracking.nearestHub && <div><span>Nearest Hub:</span> <strong>{modal.order.tracking.nearestHub}</strong></div>}
                      {modal.order.tracking.expectedDate && <div><span>Expected Date:</span> <strong>{modal.order.tracking.expectedDate}</strong></div>}
                      {modal.order.tracking.speedPostId && <div><span>Speed Post ID:</span> <strong>{modal.order.tracking.speedPostId}</strong></div>}
                      {modal.order.tracking.deliveryBoyName && <div><span>Delivery Boy:</span> <strong>{modal.order.tracking.deliveryBoyName}</strong></div>}
                    </div>
                  )}
                </>}
                <ul>
                  {modal.order.items.map((item, i) => <li key={i}><span>{item.title} × {item.qty}</span><b>{money(item.qty * item.price)}</b></li>)}
                  <li><strong>Total</strong><strong>{money(total(modal.order))}</strong></li>
                </ul>
              </div>
            )}
        </Modal>
      )}
      {toast && <div className="Orders-toast" role="status">{toast}</div>}
    </div>
  )
}

export default Orders