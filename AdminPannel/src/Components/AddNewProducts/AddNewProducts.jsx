import React, { useEffect, useRef, useState } from 'react'
import './AddNewProducts.css'

const CATEGORIES = ['Books', 'Agarbatti', 'Electronics', 'Home & Living', 'Fashion']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const emptyForm = () => ({ title: '', category: '', price: '', discount: '', specs: '', tags: '', active: true, date: new Date(), image: null, preview: '' })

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

const Dropdown = ({ value, options, onChange, placeholder, label = v => v }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutside(ref, () => setOpen(false))
  return (
    <div ref={ref} className={`AddNewProducts-dropdown ${open ? 'is-open' : ''}`} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="AddNewProducts-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{value === '' ? placeholder : label(value)}</span><Icon name="down" />
      </button>
      <ul className="AddNewProducts-menu">
        {options.map(o => (
          <li key={o}><button type="button" className={o === value ? 'is-selected' : ''} onClick={() => { onChange(o); setOpen(false) }}>{label(o)}</button></li>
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
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [words, setWords] = useState(0)
  const [modal, setModal] = useState('')
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const editor = useRef(null)
  const fileInput = useRef(null)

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
  const takeFile = file => {
    if (!file) return
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024)
      return setErrors(e => ({ ...e, image: 'Choose a JPG, PNG or WEBP under 5MB.' }))
    const reader = new FileReader()
    reader.onload = () => { set('image', file); set('preview', reader.result) }
    reader.readAsDataURL(file)
  }
  const clear = () => {
    setForm(emptyForm())
    setErrors({})
    setWords(0)
    editor.current.innerHTML = ''
    fileInput.current.value = ''
  }
  const submit = async e => {
    e.preventDefault()
    const found = {}
    if (!form.title.trim()) found.title = 'Enter a product title.'
    if (!form.category) found.category = 'Select a category.'
    if (!(Number(form.price) > 0)) found.price = 'Enter a price above 0.'
    if (Number(form.discount) < 0 || Number(form.discount) > 100) found.discount = 'Discount must be 0 to 100.'
    if (!words && !editor.current.querySelector('img,iframe,video')) found.description = 'Write a product description.'
    if (!form.image) found.image = 'Upload a product image.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await onAdd?.({
        ...form, title: form.title.trim(), price: Number(form.price), discount: Number(form.discount),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), description: editor.current.innerHTML,
      })
      clear()
      setModal('success')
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
        <header className="AddNewProducts-header"><span />Product Details</header>
        <div className="AddNewProducts-top">
          <div className="AddNewProducts-column">
            {field('title', 'Product Title', true, input('title', 'Enter product title...'))}
            {field('category', 'Category', true, <Dropdown value={form.category} options={CATEGORIES} placeholder="Select Category" onChange={v => set('category', v)} />)}
            {field('price', 'Price (₹)', true, input('price', 'Enter price...', 'number'))}
            {field('discount', 'Discount (%)', false, input('discount', 'Enter discount percentage...', 'number'))}
          </div>
          {field('description', 'Product Description', true, <Editor editor={editor} onChange={typed} words={words} error={errors.description} />)}
        </div>
        <div className="AddNewProducts-bottom">
          {field('image', 'Product Image', true, (
            <label className={`AddNewProducts-upload ${drag ? 'is-drag' : ''}`}
              onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); takeFile(e.dataTransfer.files[0]) }}>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => takeFile(e.target.files[0])} />
              {form.preview ? <><img src={form.preview} alt="Selected product" /><small>Click or drop to replace</small></>
                : <><Icon name="upload" /><strong>Click to upload image</strong><small>Supports: JPG, PNG, WEBP (Max: 5MB)</small></>}
            </label>
          ))}
          {field('specs', 'Product Specifications', false, <textarea className="AddNewProducts-control" placeholder="Enter product specifications..." value={form.specs} onChange={e => set('specs', e.target.value)} />)}
          <div className="AddNewProducts-column">
            {field('tags', 'Tags', false, input('tags', 'Enter tags (comma separated)...'))}
            {field('date', 'Added On', false, <Calendar value={form.date} onChange={v => set('date', v)} />)}
            {field('active', 'Status', true, (
              <button type="button" role="switch" aria-checked={form.active} className="AddNewProducts-switch" onClick={() => set('active', !form.active)}>
                <i />{form.active ? 'Active' : 'Inactive'}
              </button>
            ))}
          </div>
        </div>
        <div className="AddNewProducts-actions">
          <button type="submit" className="AddNewProducts-btn" disabled={busy}><Icon name="send" />{busy ? 'Adding...' : 'Add Product'}</button>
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