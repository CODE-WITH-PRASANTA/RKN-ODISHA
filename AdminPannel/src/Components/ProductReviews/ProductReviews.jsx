import React, { useEffect, useState } from 'react'
import { FiEye, FiSearch, FiStar, FiTrash2, FiX } from 'react-icons/fi'
import './ProductReviews.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const REVIEWS_API = `${BASE_API}/product-reviews`

const fmtDate = d => {
  const dt = new Date(d || Date.now())
  return Number.isNaN(dt.getTime())
    ? ''
    : dt.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

const ProductReviews = () => {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [search, setSearch] = useState('')
  const [viewItem, setViewItem] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    fetch(REVIEWS_API)
      .then(r => r.json())
      .then(json => {
        if (!active) return
        if (json?.success && Array.isArray(json.data)) {
          setReviews(json.data)
        }
      })
      .catch(() => {
        if (active) setToast('Failed to load product reviews')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const filtered = reviews.filter(r => {
    if (statusFilter !== 'All Status' && r.status !== statusFilter) return false
    const q = search.trim().toLowerCase()
    if (!q) return true
    return `${r.productTitle || ''} ${r.name || ''} ${r.title || ''} ${r.comment || ''}`
      .toLowerCase()
      .includes(q)
  })

  const toggleStatus = async item => {
    try {
      const res = await fetch(`${REVIEWS_API}/${item.id}/status`, { method: 'PATCH' })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to update status')
      setReviews(all => all.map(r => (r.id === item.id ? json.data : r)))
      setToast(json.message || 'Review status updated')
    } catch (err) {
      setToast(err?.message || 'Could not update status')
    }
  }

  const remove = async id => {
    try {
      const res = await fetch(`${REVIEWS_API}/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to delete')
      setReviews(all => all.filter(r => r.id !== id))
      setToast('Review deleted')
    } catch (err) {
      setToast(err?.message || 'Could not delete review')
    }
  }

  const draftCount = reviews.filter(r => r.status === 'Draft').length
  const publishedCount = reviews.filter(r => r.status === 'Published').length

  return (
    <div className="ProductReviews">
      <div className="ProductReviews-top">
        <nav>Home › Product Management › <strong>Product Reviews</strong></nav>
      </div>

      <section className="ProductReviews-card">
        <header className="ProductReviews-header">
          <div>
            <h2>Product Reviews</h2>
            <p>Approve draft customer reviews to publish them on the storefront.</p>
          </div>
          <div className="ProductReviews-controls">
            <label className="ProductReviews-search">
              <FiSearch size={15} />
              <input
                placeholder="Search reviews..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search product reviews"
              />
            </label>
          </div>
        </header>

        <div className="ProductReviews-tabs">
          {[
            { label: 'All Status', count: reviews.length },
            { label: 'Draft', count: draftCount },
            { label: 'Published', count: publishedCount },
          ].map(tab => (
            <button
              key={tab.label}
              type="button"
              className={statusFilter === tab.label ? 'is-active' : ''}
              onClick={() => setStatusFilter(tab.label)}
            >
              {tab.label === 'All Status' ? 'All Reviews' : tab.label}
              <span>{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="ProductReviews-scroll">
          <table className="ProductReviews-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Reviewer</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Product" className="ProductReviews-product">{r.productTitle || '—'}</td>
                  <td data-label="Reviewer">
                    <div className="ProductReviews-reviewer">
                      <strong>{r.name}</strong>
                      {r.email && <small>{r.email}</small>}
                    </div>
                  </td>
                  <td data-label="Rating">
                    <span className="ProductReviews-stars">
                      <FiStar size={13} /> {Number(r.rating) || 0} / 5
                    </span>
                  </td>
                  <td data-label="Review">
                    <div className="ProductReviews-clip" title={r.comment}>
                      {r.title ? <strong>{r.title}: </strong> : null}
                      {r.comment}
                    </div>
                  </td>
                  <td data-label="Status">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.status === 'Published'}
                      className={`ProductReviews-switch ${r.status === 'Published' ? 'is-on' : ''}`}
                      onClick={() => toggleStatus(r)}
                      title="Click to publish or move to draft"
                    >
                      <span className="ProductReviews-switchTrack" aria-hidden="true" />
                      <span>{r.status}</span>
                    </button>
                  </td>
                  <td data-label="Date">{fmtDate(r.createdAt)}</td>
                  <td data-label="Actions">
                    <div className="ProductReviews-actions">
                      <button
                        type="button"
                        className="is-eye"
                        aria-label="View review"
                        onClick={() => setViewItem(r)}
                      >
                        <FiEye size={15} />
                      </button>
                      <button
                        type="button"
                        className="is-trash"
                        aria-label="Delete review"
                        onClick={() => remove(r.id)}
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="ProductReviews-empty">
              {loading ? 'Loading product reviews...' : 'No reviews found.'}
            </p>
          )}
        </div>
      </section>

      {viewItem && (
        <div className="ProductReviews-overlay" onClick={() => setViewItem(null)}>
          <div className="ProductReviews-modal" onClick={e => e.stopPropagation()}>
            <header>
              <h3>{viewItem.productTitle || 'Product Review'}</h3>
              <button type="button" onClick={() => setViewItem(null)} aria-label="Close">
                <FiX size={18} />
              </button>
            </header>
            <div className="ProductReviews-modalBody">
              <p><strong>Reviewer:</strong> {viewItem.name}{viewItem.email ? ` (${viewItem.email})` : ''}</p>
              <p><strong>Rating:</strong> {viewItem.rating} / 5</p>
              <p><strong>Status:</strong> {viewItem.status}</p>
              {viewItem.title && <p><strong>Title:</strong> {viewItem.title}</p>}
              <p><strong>Comment:</strong><br />{viewItem.comment}</p>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="ProductReviews-toast" role="status">{toast}</div>}
    </div>
  )
}

export default ProductReviews
