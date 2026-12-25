import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import './AddNewProducts.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || 'https://pub-ca88a684069d4094b5da71b608770188.r2.dev').replace(/\/+$/, '')
const PRODUCTS_API = `${BASE_API}/products`
const PRODUCT_CATEGORIES_API = `${BASE_API}/product-categories?status=Active`
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const emptyForm = () => ({ title: '', brandName: '', category: '', price: '', discount: '', stock: '', returnPolicy: '', returnPolicyFile: null, returnPolicyName: '', specs: '', tags: [], active: true, date: new Date(), imageItems: [] })

const PATHS = {
  down: 'M6 9l6 6 6-6',
  calendar: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',
  upload: 'M7 18a5 5 0 0 1-1-10 6 6 0 0 1 12 0 5 5 0 0 1 0 10M12 21v-9M8 15l4-4 4 4',
  send: 'M21 3L3 10l7 4 4 7zM10 14l11-11',
  reset: 'M20 4v5h-5M4 20v-5h5M5 9a7 7 0 0 1 14 0M19 15a7 7 0 0 1-14 0',
  justifyLeft: 'M4 6h16M4 10h10M4 14h16M4 18h10',
  justifyCenter: 'M4 6h16M7 10h10M4 14h16M7 18h10',
  justifyRight: 'M4 6h16M10 10h10M4 14h16M10 18h10',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  image: 'M4 5h16v14H4zM4 17l5-6 4 4 3-3 4 5M15 8h1',
  video: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  insertUnorderedList: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  insertOrderedList: 'M10 6h10M10 12h10M10 18h10M4 4h1v5M3 15h3l-3 5h3',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
}
const Icon = ({ name }) => <svg className="AddNewProducts-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>

const useOutside = (ref, close) => useEffect(() => {
  const handle = e => ref.current && !ref.current.contains(e.target) && close()
  document.addEventListener('pointerdown', handle)
  return () => document.removeEventListener('pointerdown', handle)
}, [])

const toCategoryImg = img => {
  if (!img) return ''
  const s = String(img).trim()
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i.test(s)) {
    return s.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i, `${R2_PUBLIC_URL}/uploads/`)
  }
  if (s.startsWith('http') || s.startsWith('data:') || s.startsWith('blob:')) return s
  return `${R2_PUBLIC_URL}${s.startsWith('/') ? '' : '/'}${s}`
}

const Dropdown = ({ value, options, onChange, placeholder, label = v => v, showImage = false }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutside(ref, () => setOpen(false))

  const normalized = options.map(o =>
    typeof o === 'object' && o !== null
      ? { value: o.name ?? o.value ?? '', image: toCategoryImg(o.image || '') }
      : { value: o, image: '' }
  )
  const selected = normalized.find(o => o.value === value)

  const renderThumb = (opt, sizeClass = '') => {
    if (!showImage) return null
    if (opt?.image) {
      return <img src={opt.image} alt="" className={`AddNewProducts-optImg ${sizeClass}`} />
    }
    const letter = String(opt?.value || '?').charAt(0).toUpperCase()
    return <span className={`AddNewProducts-optFallback ${sizeClass}`} aria-hidden="true">{letter}</span>
  }

  return (
    <div ref={ref} className={`AddNewProducts-dropdown ${open ? 'is-open' : ''}`} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="AddNewProducts-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="AddNewProducts-optRow">
          {value !== '' && renderThumb(selected)}
          <span>{value === '' ? placeholder : label(value)}</span>
        </span>
        <Icon name="down" />
      </button>
      <ul className="AddNewProducts-menu">
        {normalized.map(o => (
          <li key={o.value}>
            <button type="button" className={o.value === value ? 'is-selected' : ''} onClick={() => { onChange(o.value); setOpen(false) }}>
              <span className="AddNewProducts-optRow">
                {renderThumb(o)}
                <span>{label(o.value)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Calendar = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(value)
  const ref = useRef(null)
  useOutside(ref, () => setOpen(false))
  const y = view.getFullYear(), m = view.getMonth(), now = new Date()
  const pick = date => { onChange(date); setView(date); setOpen(false) }
  return (
    <div className="AddNewProducts-calendar" ref={ref} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="AddNewProducts-control" onClick={() => { setView(value); setOpen(!open) }}>
        <span>{value.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span><Icon name="calendar" />
      </button>
      {open && (
        <div className="AddNewProducts-panel">
          <div className="AddNewProducts-calendarHead">
            <button type="button" aria-label="Previous month" onClick={() => setView(new Date(y, m - 1, 1))}>‹</button>
            <Dropdown value={m} options={MONTHS.map((_, i) => i)} label={i => MONTHS[i].slice(0, 3)} onChange={v => setView(new Date(y, v, 1))} />
            <Dropdown value={y} options={Array.from({ length: 11 }, (_, i) => now.getFullYear() - 5 + i)} onChange={v => setView(new Date(v, m, 1))} />
            <button type="button" aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))}>›</button>
          </div>
          <div className="AddNewProducts-days">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <b key={d}>{d}</b>)}
            {Array.from({ length: new Date(y, m, 1).getDay() }, (_, i) => <span key={'e' + i} />)}
            {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
              const d = new Date(y, m, i + 1)
              const same = x => x.toDateString() === d.toDateString()
              return <button type="button" key={i} className={same(value) ? 'is-selected' : same(now) ? 'is-today' : ''} onClick={() => pick(d)}>{i + 1}</button>
            })}
          </div>
          <button type="button" className="AddNewProducts-today" onClick={() => pick(new Date())}>Today</button>
        </div>
      )}
    </div>
  )
}

const TOOLS = [['bold', 'B'], ['italic', 'I'], ['underline', 'U'], null, ['justifyLeft'], ['justifyCenter'], ['justifyRight'], null, ['link'], ['image'], ['video'], null, ['insertUnorderedList'], ['insertOrderedList'], null, ['full']]

const Editor = ({ editor, onChange, words, error }) => {
  const [active, setActive] = useState([])
  const [ask, setAsk] = useState('')
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')
  const [full, setFull] = useState(false)
  const range = useRef(null)
  const picker = useRef(null)

  useEffect(() => {
    const track = () => {
      const s = window.getSelection()
      if (!s.rangeCount || !editor.current.contains(s.anchorNode)) return
      range.current = s.getRangeAt(0).cloneRange()
      setActive(TOOLS.filter(t => t && !['link', 'image', 'video', 'full'].includes(t[0]) && document.queryCommandState(t[0])).map(t => t[0]))
    }
    document.addEventListener('selectionchange', track)
    return () => document.removeEventListener('selectionchange', track)
  }, [])

  const run = (command, value) => {
    const saved = range.current
    editor.current.focus()
    if (saved && editor.current.contains(saved.startContainer)) {
      const s = window.getSelection()
      s.removeAllRanges()
      s.addRange(saved)
    }
    document.execCommand(command, false, value)
    onChange()
  }
  const click = name => {
    setMessage('')
    if (name === 'full') return setFull(!full)
    if (name === 'image') return picker.current.click()
    if (name === 'link' || name === 'video') { setUrl(''); return setAsk(ask === name ? '' : name) }
    run(name)
  }
  const addImage = e => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) return setMessage('Choose a JPG, PNG or WEBP under 5MB.')
    const reader = new FileReader()
    reader.onload = () => run('insertHTML', `<img src="${reader.result}" alt="">`)
    reader.readAsDataURL(file)
  }
  const insertUrl = () => {
    let link
    try { link = new URL(/^https?:\/\//i.test(url) ? url : 'https://' + url) } catch { return setMessage('Enter a valid web address.') }
    const safe = link.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    if (ask === 'link') {
      if (range.current && !range.current.collapsed) run('createLink', link.href)
      else run('insertHTML', `<a href="${safe}">${safe}</a>&nbsp;`)
    } else {
      const id = /(^|\.)(youtube\.com|youtu\.be)$/.test(link.hostname) && link.href.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)
      if (id) run('insertHTML', `<div contenteditable="false"><iframe src="https://www.youtube.com/embed/${id[1]}" allowfullscreen></iframe></div><p><br></p>`)
      else if (/\.(mp4|webm|ogg)$/i.test(link.pathname)) run('insertHTML', `<video src="${safe}" controls></video><p><br></p>`)
      else return setMessage('Paste a YouTube, MP4 or WEBM link.')
    }
    setAsk('')
    setMessage('')
  }

  return (
    <div className={`AddNewProducts-editor ${full ? 'is-full' : ''} ${error ? 'is-invalid' : ''}`} onKeyDown={e => e.key === 'Escape' && setFull(false)}>
      <div className="AddNewProducts-toolbar">
        {TOOLS.map((t, i) => t ? (
          <button type="button" key={t[0]} title={t[0]} aria-label={t[0]} className={`is-${t[0]} ${active.includes(t[0]) ? 'is-on' : ''}`}
            onMouseDown={e => e.preventDefault()} onClick={() => click(t[0])}>{t[1] || <Icon name={t[0]} />}</button>
        ) : <span key={i} />)}
      </div>
      {ask && (
        <div className="AddNewProducts-urlbar">
          <input autoFocus placeholder={`Paste ${ask} address`} value={url} onChange={e => setUrl(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); insertUrl() } }} />
          <button type="button" onClick={insertUrl}>Insert {ask}</button>
        </div>
      )}
      {message && <p className="AddNewProducts-error">{message}</p>}
      <input type="file" hidden ref={picker} accept="image/jpeg,image/png,image/webp" onChange={addImage} />
      <div ref={editor} className={`AddNewProducts-area ${words ? '' : 'is-empty'}`} contentEditable suppressContentEditableWarning
        role="textbox" aria-multiline="true" aria-label="Product description" data-placeholder="Write product description..."
        onInput={onChange}
        onPaste={e => { e.preventDefault(); run('insertText', e.clipboardData.getData('text/plain')) }}
        onDrop={e => e.preventDefault()} />
      <div className="AddNewProducts-count">{words} {words === 1 ? 'word' : 'words'}</div>
    </div>
  )
}

const AddNewProducts = ({ onAdd }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit') || location.state?.product?.id || ''
  const isEditing = Boolean(editId)

  const [form, setForm] = useState(emptyForm)
  const [tagInput, setTagInput] = useState('')
  const [categories, setCategories] = useState([])
  const [errors, setErrors] = useState({})
  const [words, setWords] = useState(0)
  const [modal, setModal] = useState('')
  const [drag, setDrag] = useState(false)
  const [policyDrag, setPolicyDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const editor = useRef(null)
  const fileInput = useRef(null)
  const policyFileInput = useRef(null)

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch(PRODUCT_CATEGORIES_API)
        if (!res.ok) return
        const data = await res.json()
        setCategories(
          Array.isArray(data)
            ? data
                .filter(c => c.status === 'Active')
                .map(c => ({ name: c.name, image: c.image || '' }))
            : []
        )
      } catch {
        // leave categories empty if request fails
      }
    }
    loadCategories()
  }, [])

  useEffect(() => {
    if (!editId) return
    const applyProduct = p => {
      if (!p) return
      const existingUrls = Array.isArray(p.images) && p.images.length
        ? p.images
        : p.image
          ? [p.image]
          : []
      setForm({
        title: p.title || '',
        brandName: p.brandName || '',
        category: p.category || '',
        price: p.price ?? '',
        discount: p.discount ?? '',
        stock: p.stock ?? '',
        returnPolicy: p.returnPolicy || '',
        returnPolicyFile: null,
        returnPolicyName: p.returnPolicy ? p.returnPolicy.split('/').pop() : '',
        specs: p.specs || '',
        tags: Array.isArray(p.tags) ? p.tags : [],
        active: p.status !== 'Inactive',
        date: p.date ? new Date(p.date) : new Date(),
        imageItems: existingUrls.map((url, idx) => ({ id: `existing-${idx}-${url}`, url, file: null })),
      })
      if (editor.current) {
        editor.current.innerHTML = p.description || ''
        setWords(editor.current.innerText.trim().split(/\s+/).filter(Boolean).length)
      }
    }

    const fromState = location.state?.product
    if (fromState && String(fromState.id) === String(editId)) {
      applyProduct(fromState)
      return
    }

    fetch(`${PRODUCTS_API}/${editId}`)
      .then(r => (r.ok ? r.json() : null))
      .then(applyProduct)
      .catch(() => {})
  }, [editId, location.state])

  const set = (key, value) => {
    setForm(f => ({ ...f, [key]: value }))
    setErrors(e => ({ ...e, [key]: '' }))
  }
  const typed = () => {
    const el = editor.current
    const count = el.innerText.trim().split(/\s+/).filter(Boolean).length
    if (el.innerHTML === '<br>') el.innerHTML = ''
    setWords(count)
    setErrors(e => ({ ...e, description: '' }))
  }
  const takeFiles = fileList => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    const valid = []
    for (const file of files) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
        setErrors(e => ({ ...e, image: 'Choose JPG, PNG or WEBP images under 5MB each.' }))
        continue
      }
      valid.push({
        id: `new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        url: URL.createObjectURL(file),
        file,
      })
    }
    if (valid.length) {
      setForm(f => ({ ...f, imageItems: [...f.imageItems, ...valid] }))
      setErrors(e => ({ ...e, image: '' }))
    }
    if (fileInput.current) fileInput.current.value = ''
  }
  const removeImageItem = id => {
    setForm(f => {
      const target = f.imageItems.find(item => item.id === id)
      if (target?.file && target.url?.startsWith('blob:')) {
        URL.revokeObjectURL(target.url)
      }
      return { ...f, imageItems: f.imageItems.filter(item => item.id !== id) }
    })
  }
  const takePolicyFile = file => {
    if (!file) return
    if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
      return setErrors(e => ({ ...e, returnPolicy: 'Choose JPG, PNG, WEBP or PDF under 5MB.' }))
    }
    const previewUrl = file.type === 'application/pdf' ? 'pdf' : URL.createObjectURL(file)
    setForm(f => {
      if (f.returnPolicy?.startsWith('blob:')) URL.revokeObjectURL(f.returnPolicy)
      return {
        ...f,
        returnPolicy: previewUrl,
        returnPolicyFile: file,
        returnPolicyName: file.name,
      }
    })
    setErrors(e => ({ ...e, returnPolicy: '' }))
    if (policyFileInput.current) policyFileInput.current.value = ''
  }
  const clearPolicyFile = () => {
    setForm(f => {
      if (f.returnPolicy?.startsWith('blob:')) URL.revokeObjectURL(f.returnPolicy)
      return { ...f, returnPolicy: '', returnPolicyFile: null, returnPolicyName: '' }
    })
    if (policyFileInput.current) policyFileInput.current.value = ''
  }
  const addTag = () => {
    const next = tagInput.trim()
    if (!next) return
    if (!form.tags.includes(next)) {
      set('tags', [...form.tags, next])
    }
    setTagInput('')
  }
  const removeTag = tagToRemove => {
    set('tags', form.tags.filter(t => t !== tagToRemove))
  }
  const clear = () => {
    setForm(emptyForm())
    setTagInput('')
    setErrors({})
    setWords(0)
    editor.current.innerHTML = ''
    if (fileInput.current) fileInput.current.value = ''
    if (policyFileInput.current) policyFileInput.current.value = ''
  }
  const submit = async e => {
    e.preventDefault()
    const found = {}
    if (!form.title.trim()) found.title = 'Enter a product title.'
    if (!form.category) found.category = 'Select a category.'
    if (!(Number(form.price) > 0)) found.price = 'Enter a price above 0.'
    if (Number(form.discount) < 0 || Number(form.discount) > 100) found.discount = 'Discount must be 0 to 100.'
    if (form.stock !== '' && Number(form.stock) < 0) found.stock = 'Stock cannot be negative.'
    if (!words && !editor.current.querySelector('img,iframe,video')) found.description = 'Write a product description.'
    if (!isEditing && !form.imageItems.length) found.image = 'Upload at least one product image.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const pendingTag = tagInput.trim()
      const finalTags = pendingTag && !form.tags.includes(pendingTag)
        ? [...form.tags, pendingTag]
        : form.tags

      const body = new FormData()
      body.append('title', form.title.trim())
      body.append('brandName', form.brandName.trim())
      body.append('category', form.category)
      body.append('price', String(Number(form.price)))
      body.append('discount', String(Number(form.discount || 0)))
      body.append('stock', String(Math.max(0, Number(form.stock || 0))))
      if (form.returnPolicyFile) {
        body.append('returnPolicyFile', form.returnPolicyFile)
      } else {
        body.append('returnPolicy', form.returnPolicy || '')
      }
      body.append('description', editor.current.innerHTML)
      body.append('specs', form.specs || '')
      body.append('tags', JSON.stringify(finalTags))
      body.append('status', form.active ? 'Active' : 'Inactive')
      body.append('date', form.date instanceof Date ? form.date.toISOString() : new Date().toISOString())
      const existingUrls = form.imageItems.filter(item => !item.file).map(item => item.url)
      body.append('existingImages', JSON.stringify(existingUrls))
      form.imageItems.filter(item => item.file).forEach(item => {
        body.append('images', item.file)
      })

      const url = isEditing ? `${PRODUCTS_API}/${editId}` : PRODUCTS_API
      const method = isEditing ? 'PUT' : 'POST'
      const res = await fetch(url, { method, body })
      const saved = await res.json()
      if (!res.ok) throw new Error(saved.message || 'Failed to save product.')

      await onAdd?.(saved)
      clear()
      navigate('/products')
    } catch {
      setModal('failed')
    } finally {
      setBusy(false)
    }
  }

  const field = (key, text, required, control) => (
    <div className={`AddNewProducts-field ${errors[key] ? 'is-invalid' : ''}`}>
      <span className="AddNewProducts-label">{text} {required && <em>*</em>}</span>
      {control}
      {errors[key] && <small className="AddNewProducts-error" role="alert">{errors[key]}</small>}
    </div>
  )
  const input = (key, placeholder, type = 'text') => (
    <input className="AddNewProducts-control" type={type} min="0" step="any" placeholder={placeholder} aria-label={key}
      value={form[key]} onChange={e => set(key, e.target.value)} onWheel={e => e.target.blur()} />
  )
  const messages = {
    success: ['Product added', 'Your product was added successfully.'],
    failed: ['Product not added', 'Check your connection and try again. Your details are still here.'],
    reset: ['Reset form?', 'Everything you entered will be cleared.'],
  }

  return (
    <div className="AddNewProducts">
      <form className="AddNewProducts-card" onSubmit={submit} noValidate>
        <header className="AddNewProducts-header"><span />{isEditing ? 'Edit Product' : 'Product Details'}</header>
        <div className="AddNewProducts-top">
          <div className="AddNewProducts-column">
            {field('title', 'Product Title', true, input('title', 'Enter product title...'))}
            {field('brandName', 'Brand Name', false, input('brandName', 'Enter brand name...'))}
            {field('category', 'Category', true, <Dropdown showImage value={form.category} options={categories} placeholder={categories.length ? 'Select Category' : 'No active categories'} onChange={v => set('category', v)} />)}
            {field('price', 'Price (₹)', true, input('price', 'Enter price...', 'number'))}
            {field('discount', 'Discount (%)', false, input('discount', 'Enter discount percentage...', 'number'))}
            {field('stock', 'Stock Quantity', false, input('stock', 'Enter stock quantity...', 'number'))}
          </div>
          {field('description', 'Product Description', true, <Editor editor={editor} onChange={typed} words={words} error={errors.description} />)}
        </div>
        <div className="AddNewProducts-bottom">
          {field('image', 'Product Images', true, (
            <div className="AddNewProducts-uploadWrap">
              <label className={`AddNewProducts-upload ${drag ? 'is-drag' : ''}`}
                onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); takeFiles(e.dataTransfer.files) }}>
                <input ref={fileInput} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => takeFiles(e.target.files)} />
                <Icon name="upload" />
                <strong>Click or drop to upload images</strong>
                <small>Supports multiple: JPG, PNG, WEBP (Max: 5MB each)</small>
              </label>
              {form.imageItems.length > 0 && (
                <div className="AddNewProducts-gallery">
                  {form.imageItems.map((item, idx) => (
                    <div key={item.id} className="AddNewProducts-thumb">
                      <img src={item.url} alt={`Product preview ${idx + 1}`} />
                      <button type="button" aria-label={`Remove image ${idx + 1}`} onClick={() => removeImageItem(item.id)}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {field('returnPolicy', 'Return & Policy (Image / PDF)', false, (
            <div className="AddNewProducts-uploadWrap">
              <label className={`AddNewProducts-upload ${policyDrag ? 'is-drag' : ''}`}
                onDragOver={e => { e.preventDefault(); setPolicyDrag(true) }} onDragLeave={() => setPolicyDrag(false)}
                onDrop={e => { e.preventDefault(); setPolicyDrag(false); takePolicyFile(e.dataTransfer.files[0]) }}>
                <input ref={policyFileInput} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e => takePolicyFile(e.target.files[0])} />
                {form.returnPolicy ? (
                  form.returnPolicy === 'pdf' || /\.pdf($|\?)/i.test(form.returnPolicy) ? (
                    <div className="AddNewProducts-policyPreview">
                      <span className="AddNewProducts-pdfBadge">PDF</span>
                      <span className="AddNewProducts-pdfName">{form.returnPolicyName || 'Return Policy.pdf'}</span>
                      <small>Click or drop to replace</small>
                    </div>
                  ) : (
                    <>
                      <img src={form.returnPolicy} alt="Return policy preview" />
                      <small>Click or drop to replace</small>
                    </>
                  )
                ) : (
                  <>
                    <Icon name="upload" />
                    <strong>Click or drop image / PDF</strong>
                    <small>Supports: JPG, PNG, WEBP, PDF (Max: 5MB)</small>
                  </>
                )}
              </label>
              {form.returnPolicy && (
                <div className="AddNewProducts-policyActions">
                  {/^https?:\/\//i.test(form.returnPolicy) && (
                    <a href={form.returnPolicy} target="_blank" rel="noreferrer" className="AddNewProducts-policyLink">View Uploaded File</a>
                  )}
                  <button type="button" className="AddNewProducts-policyRemove" onClick={clearPolicyFile}>Remove File</button>
                </div>
              )}
            </div>
          ))}
          {field('specs', 'Product Specifications', false, <textarea className="AddNewProducts-control" placeholder="Enter product specifications..." value={form.specs} onChange={e => set('specs', e.target.value)} />)}
          <div className="AddNewProducts-column">
            {field('tags', 'Tags', false, (
              <div className="AddNewProducts-tagsWrap">
                <div className="AddNewProducts-tagRow">
                  <input
                    className="AddNewProducts-control"
                    type="text"
                    placeholder="Enter tag..."
                    aria-label="tags"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag()
                      }
                    }}
                  />
                  <button type="button" className="AddNewProducts-tagAdd" onClick={addTag}>
                    Add
                  </button>
                </div>
                {form.tags.length > 0 && (
                  <div className="AddNewProducts-tagList">
                    {form.tags.map(tag => (
                      <span key={tag} className="AddNewProducts-tagChip">
                        {tag}
                        <button type="button" aria-label={`Remove ${tag}`} onClick={() => removeTag(tag)}>×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {field('date', 'Added On', false, <Calendar value={form.date} onChange={v => set('date', v)} />)}
            {field('active', 'Status', true, (
              <button type="button" role="switch" aria-checked={form.active} className="AddNewProducts-switch" onClick={() => set('active', !form.active)}>
                <i />{form.active ? 'Active' : 'Inactive'}
              </button>
            ))}
          </div>
        </div>
        <div className="AddNewProducts-actions">
          <button type="submit" className="AddNewProducts-btn" disabled={busy}>
            <Icon name="send" />{busy ? (isEditing ? 'Saving...' : 'Adding...') : isEditing ? 'Save Changes' : 'Add Product'}
          </button>
          <button type="button" className="AddNewProducts-btn is-light" disabled={busy} onClick={() => setModal('reset')}><Icon name="reset" />Reset Form</button>
        </div>
      </form>
      {modal && (
        <div className="AddNewProducts-overlay" onMouseDown={e => e.target === e.currentTarget && setModal('')} onKeyDown={e => e.key === 'Escape' && setModal('')}>
          <div className="AddNewProducts-modal" role="dialog" aria-modal="true" aria-label={messages[modal][0]}>
            <h3>{messages[modal][0]}</h3>
            <p>{messages[modal][1]}</p>
            {modal === 'reset' && <button type="button" className="AddNewProducts-btn is-light" onClick={() => setModal('')}>Cancel</button>}
            <button type="button" autoFocus className="AddNewProducts-btn" onClick={() => { if (modal === 'reset') clear(); setModal('') }}>{modal === 'reset' ? 'Reset Form' : 'OK'}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AddNewProducts