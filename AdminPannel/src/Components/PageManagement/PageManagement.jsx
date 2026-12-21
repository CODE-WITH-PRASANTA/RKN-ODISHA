import React, { useEffect, useRef, useState } from 'react'
import './PageManagement.css'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const API_PAGES = `${BASE_API}/pages`

const toDate = d => {
  const parsed = d instanceof Date ? d : new Date(d || Date.now())
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}
const normalizePage = p => ({
  id: p?.id || p?._id || '',
  title: p?.title || '',
  slug: p?.slug || '',
  status: p?.status === 'Draft' ? 'Draft' : 'Published',
  date: toDate(p?.date || p?.updatedAt || p?.createdAt),
  content: p?.content || '',
  image: p?.image || '',
  description: p?.description || '',
  metaTitle: p?.metaTitle || '',
  metaDescription: p?.metaDescription || '',
  metaKeywords: p?.metaKeywords || '',
})

const day = d => toDate(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const time = d => toDate(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
const midnight = d => {
  const dt = toDate(d)
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate())
}
const slugify = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const clean = html => {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script,style,object,embed,link,meta,base,form,svg,math').forEach(el => el.remove())
  doc.body.querySelectorAll('*').forEach(el => {
    [...el.attributes].forEach(a => {
      if (/^on|^srcdoc$/i.test(a.name) || /^\s*(javascript|vbscript):/i.test(a.value)) el.removeAttribute(a.name)
    })
    if (el.tagName === 'IFRAME' && !el.src.startsWith('https://www.youtube.com/embed/')) el.remove()
  })
  return doc.body.innerHTML
}

const PATHS = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  filter: 'M3 4h18l-7 8v7l-4 2v-9z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  export: 'M12 3v11M7 10l5 5 5-5M4 20h16',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  edit: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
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
const Icon = ({ name }) => <svg className="PageManagement-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>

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
    <div ref={ref} className={`PageManagement-dropdown ${open ? 'is-open' : ''} ${up ? 'is-up' : ''}`}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) } }}>
      <button type="button" className="PageManagement-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{label(value)}</span><Icon name="down" />
      </button>
      <ul className="PageManagement-menu">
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
    <div className="PageManagement-calendar">
      <div className="PageManagement-calendarHead">
        <button type="button" aria-label="Previous year" onClick={() => jump(-1, 0)}>«</button>
        <button type="button" aria-label="Previous month" onClick={() => jump(0, -1)}>‹</button>
        <strong>{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
        <button type="button" aria-label="Next month" onClick={() => jump(0, 1)}>›</button>
        <button type="button" aria-label="Next year" onClick={() => jump(1, 0)}>»</button>
      </div>
      <div className="PageManagement-days">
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
    <div className="PageManagement-range" ref={ref} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="PageManagement-control" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calendar" />
        <span>{start ? `${day(start)}${end ? ' - ' + day(end) : ''}` : 'Select Date Range'}</span>
      </button>
      {open && (
        <div className="PageManagement-popover">
          <Calendar key={start ? +start : 0} start={start} end={end} onPick={pick} />
          <div className="PageManagement-presets">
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
    <div className={`PageManagement-overlay ${closing ? 'is-closing' : ''}`} onMouseDown={e => e.target === e.currentTarget && close()} onKeyDown={e => e.key === 'Escape' && close()}>
      <div className="PageManagement-modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <header><h3>{title}</h3><button type="button" aria-label="Close" onClick={() => close()}>✕</button></header>
        {children(close)}
      </div>
    </div>
  )
}

const BLOCKS = { p: 'Paragraph', h2: 'Heading', h3: 'Subheading', blockquote: 'Quote' }
const TOOLS = [['undo', '↶'], ['redo', '↷'], null, ['bold', 'B'], ['italic', 'I'], ['underline', 'U'], ['strikeThrough', 'S'], ['removeFormat', 'Tx'], null, ['justifyLeft'], ['justifyCenter'], ['justifyRight'], null, ['link'], ['image'], ['video'], null, ['insertUnorderedList'], ['insertOrderedList'], null, ['full']]

const Editor = ({ editor, onChange, words, error, label = 'Page content', placeholder = 'Write page content here...' }) => {
  const [block, setBlock] = useState('p')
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
      const tag = String(document.queryCommandValue('formatBlock')).toLowerCase()
      setBlock(BLOCKS[tag] ? tag : 'p')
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
    <div className={`PageManagement-editor ${full ? 'is-full' : ''} ${error ? 'is-invalid' : ''}`} onKeyDown={e => { if (e.key === 'Escape' && full) { e.stopPropagation(); setFull(false) } }}>
      <div className="PageManagement-toolbar">
        <Dropdown value={block} options={Object.keys(BLOCKS)} label={k => BLOCKS[k]} onChange={k => { setBlock(k); run('formatBlock', `<${k}>`) }} />
        {TOOLS.map((t, i) => t ? (
          <button type="button" key={t[0]} title={t[0]} aria-label={t[0]} className={`is-${t[0]} ${active.includes(t[0]) ? 'is-on' : ''}`}
            onMouseDown={e => e.preventDefault()} onClick={() => click(t[0])}>{t[1] || <Icon name={t[0]} />}</button>
        ) : <span key={i} />)}
      </div>
      {ask && (
        <div className="PageManagement-urlbar">
          <input autoFocus placeholder={`Paste ${ask} address`} value={url} onChange={e => setUrl(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); insertUrl() } }} />
          <button type="button" onClick={insertUrl}>Insert {ask}</button>
        </div>
      )}
      {message && <p className="PageManagement-error">{message}</p>}
      <input type="file" hidden ref={picker} accept="image/jpeg,image/png,image/webp" onChange={addImage} />
      <div ref={editor} className={`PageManagement-area ${words ? '' : 'is-empty'}`} contentEditable suppressContentEditableWarning
        role="textbox" aria-multiline="true" aria-label={label} data-placeholder={placeholder}
        onInput={onChange}
        onPaste={e => { e.preventDefault(); run('insertText', e.clipboardData.getData('text/plain')) }}
        onDrop={e => e.preventDefault()} />
      <div className="PageManagement-count">{words} {words === 1 ? 'word' : 'words'}</div>
    </div>
  )
}

const PageForm = ({ page, pages, onSave, onCancel }) => {
  const blank = { title: '', slug: '', status: 'Published', image: '' }
  const [f, setF] = useState(page || blank)
  const [imageFile, setImageFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [words, setWords] = useState(0)
  const [touched, setTouched] = useState(Boolean(page))
  const [confirm, setConfirm] = useState(false)
  const [drag, setDrag] = useState(false)
  const editor = useRef(null)
  const summary = useRef(null)
  const [summaryWords, setSummaryWords] = useState(0)
  const file = useRef(null)

  const countWords = (el = editor.current) => el.innerText.trim().split(/\s+/).filter(Boolean).length
  useEffect(() => {
    setF(page || blank)
    setImageFile(null)
    setErrors({})
    setTouched(Boolean(page))
    if (file.current) file.current.value = ''
    if (!page) {
      if (editor.current) editor.current.innerHTML = ''
      if (summary.current) summary.current.innerHTML = ''
      setWords(0)
      setSummaryWords(0)
      return
    }
    editor.current.innerHTML = clean(page.content)
    setWords(countWords())
    summary.current.innerHTML = clean(page.description || '')
    setSummaryWords(countWords(summary.current))
  }, [page])

  const set = values => { setF(old => ({ ...old, ...values })); setErrors({}) }
  const typed = () => {
    if (editor.current.innerHTML === '<br>') editor.current.innerHTML = ''
    setWords(countWords())
    setErrors({})
  }
  const typedSummary = () => {
    if (summary.current.innerHTML === '<br>') summary.current.innerHTML = ''
    setSummaryWords(countWords(summary.current))
  }
  const takeFile = chosen => {
    if (!chosen) return
    if (!/^image\/(jpeg|png|webp)$/.test(chosen.type) || chosen.size > 2 * 1024 * 1024)
      return setErrors({ image: 'Choose a JPG, PNG or WEBP under 2MB.' })
    setImageFile(chosen)
    const reader = new FileReader()
    reader.onload = () => set({ image: reader.result })
    reader.readAsDataURL(chosen)
  }
  const clear = () => {
    setF(blank); setImageFile(null); setErrors({}); setWords(0); setTouched(false)
    editor.current.innerHTML = ''
    summary.current.innerHTML = ''
    setSummaryWords(0)
    file.current.value = ''
  }
  const submit = async e => {
    e.preventDefault()
    const found = {}
    if (!f.title.trim()) found.title = 'Enter a page title.'
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug)) found.slug = 'Use lowercase letters, numbers and single hyphens.'
    else if (pages.some(p => p.slug === f.slug && p.id !== f.id)) found.slug = 'This slug is already used.'
    if (!words && !editor.current.querySelector('img,iframe,video')) found.content = 'Write the page content.'
    setErrors(found)
    if (Object.keys(found).length) return
    const data = { ...f, title: f.title.trim(), content: clean(editor.current.innerHTML), description: clean(summary.current.innerHTML), imageFile, date: new Date() }
    const ok = await onSave(data)
    if (ok !== false) {
      clear()
      onCancel?.()
    }
  }
  const field = (key, text, required, control) => (
    <div className={`PageManagement-field ${errors[key] ? 'is-invalid' : ''}`}>
      <span>{text} {required && <em>*</em>}</span>
      {control}
      {errors[key] && <small className="PageManagement-error" role="alert">{errors[key]}</small>}
    </div>
  )

  return (
    <form className="PageManagement-form" onSubmit={submit} noValidate>
      <div className="PageManagement-columns">
        <div className="PageManagement-column">
          {field('title', 'Page Title', true, <input className="PageManagement-control" aria-label="Page title" placeholder="Enter page title..." value={f.title}
            onChange={e => set({ title: e.target.value, ...(!touched && { slug: slugify(e.target.value) }) })} />)}
          {field('slug', 'Page Slug (URL)', true, <input className="PageManagement-control" aria-label="Page slug" placeholder="Enter page slug (e.g. about-us)..." value={f.slug}
            onChange={e => { setTouched(true); set({ slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }) }} />)}
          {field('content', 'Page Content', true, <Editor editor={editor} onChange={typed} words={words} error={errors.content} />)}
        </div>
        <div className="PageManagement-column">
          {field('image', 'Featured Image', false, <>
            <label className={`PageManagement-upload ${drag ? 'is-drag' : ''}`}
              onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); takeFile(e.dataTransfer.files[0]) }}>
              <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => takeFile(e.target.files[0])} />
              <Icon name="upload" /><strong>Click to upload image</strong><small>Supports: JPG, PNG, WEBP (Max: 2MB)</small>
            </label>
            {f.image ? (
              <div className="PageManagement-shot">
                <img className="PageManagement-preview" src={f.image} alt="Featured preview" />
                <button type="button" aria-label="Remove image" onClick={() => { setImageFile(null); set({ image: '' }); file.current.value = '' }}>✕</button>
              </div>
            ) : <div className="PageManagement-preview PageManagement-sample" role="img" aria-label="Sample preview" />}
          </>)}
          {field('description', 'Page Description', false, <Editor editor={summary} onChange={typedSummary} words={summaryWords} label="Page description" placeholder="Write a short description..." />)}
          {page && <div>Status<Dropdown value={f.status} options={['Published', 'Draft']} onChange={status => set({ status })} /></div>}
        </div>
      </div>
      <div className="PageManagement-buttons">
        <button type="submit" className="PageManagement-btn"><Icon name="send" />{page ? 'Save changes' : 'Add Page'}</button>
        <button type="button" className="PageManagement-btn is-light" onClick={() => page && onCancel ? onCancel() : setConfirm(true)}>
          <Icon name="reset" />{page ? 'Cancel' : 'Reset Form'}
        </button>
      </div>
      {confirm && (
        <Modal title="Reset form?" onClose={() => setConfirm(false)}>
          {done => (
            <div className="PageManagement-body">
              <p>Everything you entered will be cleared.</p>
              <footer>
                <button type="button" className="PageManagement-btn is-light" onClick={() => done()}>Cancel</button>
                <button type="button" className="PageManagement-btn" onClick={() => done(clear)}>Reset Form</button>
              </footer>
            </div>
          )}
        </Modal>
      )}
    </form>
  )
}

const buildPageFormData = data => {
  const fd = new FormData()
  fd.append('title', data.title || '')
  fd.append('slug', data.slug || '')
  fd.append('status', data.status || 'Published')
  fd.append('content', data.content || '')
  fd.append('description', data.description || '')
  if (data.imageFile) {
    fd.append('image', data.imageFile)
  } else if (!data.image) {
    fd.append('image', '')
  }
  return fd
}

const PageManagement = () => {
  const [pages, setPages] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [range, setRange] = useState([null, null])
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(5)
  const [sort, setSort] = useState({ key: 'date', dir: -1 })
  const [editingPage, setEditingPage] = useState(null)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const filterRef = useRef(null)
  const formRef = useRef(null)
  useOutside(filterRef, () => setFilterOpen(false))

  useEffect(() => {
    let active = true
    fetch(API_PAGES)
      .then(res => res.json())
      .then(json => {
        if (!active) return
        if (json?.success && Array.isArray(json.data)) {
          setPages(json.data.map(normalizePage))
        }
      })
      .catch(() => {
        if (active) setToast('Failed to load pages')
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const [from, to] = range
  const list = pages.filter(p =>
    (status === 'All Status' || p.status === status) &&
    (!from || (midnight(p.date) >= from && midnight(p.date) <= (to || from))) &&
    `${p.title} ${p.slug}`.toLowerCase().includes(search.trim().toLowerCase()))
  const sorted = [...list].sort((a, b) => sort.dir * (sort.key === 'date' ? a.date - b.date : a[sort.key].localeCompare(b[sort.key])))
  const count = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(page, count)
  const start = (current - 1) * size
  const rows = sorted.slice(start, start + size)

  const order = key => { setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 })); setPage(1) }
  const toggle = async item => {
    try {
      const res = await fetch(`${API_PAGES}/${item.id}/status`, { method: 'PATCH' })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Status update failed')
      const updated = normalizePage(json.data)
      setPages(all => all.map(p => p.id === updated.id ? updated : p))
      setToast(`${updated.title} is now ${updated.status.toLowerCase()}`)
    } catch (err) {
      setToast(err.message || 'Could not update status')
    }
  }
  const copy = slug => navigator.clipboard?.writeText('/' + slug).then(() => setToast('Link copied'), () => setToast('Could not copy the link'))
  const clearFilters = () => { setSearch(''); setStatus('All Status'); setRange([null, null]); setPage(1) }
  const add = async data => {
    try {
      const res = await fetch(API_PAGES, {
        method: 'POST',
        body: buildPageFormData(data),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Add failed')
      const created = normalizePage(json.data)
      setPages(all => [created, ...all])
      clearFilters()
      setToast('Page added')
      return true
    } catch (err) {
      setToast(err.message || 'Could not add page')
      return false
    }
  }
  const update = async data => {
    try {
      const res = await fetch(`${API_PAGES}/${data.id}`, {
        method: 'PUT',
        body: buildPageFormData(data),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Update failed')
      const saved = normalizePage(json.data)
      setPages(all => all.map(p => p.id === saved.id ? saved : p))
      setToast('Changes saved')
      return true
    } catch (err) {
      setToast(err.message || 'Could not save changes')
      return false
    }
  }
  const remove = async id => {
    try {
      const res = await fetch(`${API_PAGES}/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Delete failed')
      setPages(all => all.filter(p => p.id !== id))
      setToast('Page deleted')
    } catch (err) {
      setToast(err.message || 'Could not delete page')
    }
  }
  const exportCsv = () => {
    if (!list.length) return setToast('No pages to export')
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const lines = [['Title', 'Slug', 'Status', 'Last Updated'], ...list.map(p => [p.title, p.slug, p.status, `${day(p.date)} ${time(p.date)}`])]
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'pages.csv'
    a.click()
    URL.revokeObjectURL(url)
    setToast(`Exported ${list.length} pages`)
  }

  return (
    <div className="PageManagement">
      <section className="PageManagement-card" ref={formRef}>
        <header className="PageManagement-header"><h2><b>+</b>{editingPage ? 'Edit Page' : 'Add / Edit Page'}</h2></header>
        <PageForm key={editingPage?.id || 'new'} page={editingPage} pages={pages} onSave={editingPage ? update : add} onCancel={() => setEditingPage(null)} />
      </section>

      <section className="PageManagement-card">
        <header className="PageManagement-header">
          <h2><Icon name="list" />All Pages</h2>
          <div>
            <label className="PageManagement-search"><Icon name="search" />
              <input aria-label="Search pages" placeholder="Search pages..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </label>
            <div className="PageManagement-filter" ref={filterRef}>
              <button type="button" className="PageManagement-white is-red" aria-expanded={filterOpen} onClick={() => setFilterOpen(!filterOpen)}>
                <Icon name="filter" />Filter<Icon name="down" />
              </button>
              {filterOpen && (
                <div className="PageManagement-filterPanel">
                  <div>Status<Dropdown value={status} options={['All Status', 'Published', 'Draft']} onChange={v => { setStatus(v); setPage(1) }} /></div>
                  <div>Last updated<DateRange value={range} onChange={v => { setRange(v); setPage(1) }} /></div>
                  <button type="button" className="PageManagement-btn is-light" onClick={clearFilters}>Clear filters</button>
                </div>
              )}
            </div>
            <button type="button" className="PageManagement-white" onClick={exportCsv}><Icon name="export" />Export Pages</button>
          </div>
        </header>
        <div className="PageManagement-tabs">
          {['All Status', 'Published', 'Draft'].map(name => (
            <button type="button" key={name} className={status === name ? 'is-active' : ''} onClick={() => { setStatus(name); setPage(1) }}>
              {name === 'All Status' ? 'All pages' : name}<span>{name === 'All Status' ? pages.length : pages.filter(p => p.status === name).length}</span>
            </button>
          ))}
        </div>
        <div className="PageManagement-scroll">
          <table className="PageManagement-table">
            <thead><tr>
              {[['#'], ['Title', 'title'], ['Slug', 'slug'], ['Status', 'status'], ['Last Updated', 'date'], ['Actions']].map(([text, key]) => (
                <th key={text} aria-sort={sort.key === key ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}>
                  {key ? <button type="button" onClick={() => order(key)}>{text} <i>{sort.key !== key ? '↕' : sort.dir > 0 ? '↑' : '↓'}</i></button> : text}
                </th>
              ))}
            </tr></thead>
            <tbody>
              {rows.map((p, i) => (
                <tr key={p.id}>
                  <td data-label="#">{start + i + 1}</td>
                  <td data-label="Title"><div className="PageManagement-name"><b>{p.title[0].toUpperCase()}</b>{p.title}</div></td>
                  <td data-label="Slug"><button type="button" className="PageManagement-slug" title="Copy link" onClick={() => copy(p.slug)}>/{p.slug}</button></td>
                  <td data-label="Status">
                    <button type="button" role="switch" aria-checked={p.status === 'Published'} title="Click to toggle status"
                      className={`PageManagement-switch ${p.status === 'Published' ? 'is-on' : ''}`}
                      onClick={() => toggle(p)}>
                      <span className="PageManagement-switchTrack" aria-hidden="true" />
                      <span>{p.status}</span>
                    </button>
                  </td>
                  <td data-label="Last Updated"><div>{day(p.date)} <small>{time(p.date)}</small></div></td>
                  <td data-label="Actions">
                    <div className="PageManagement-actions">
                      <button type="button" className="is-eye" aria-label={`view ${p.title}`} onClick={() => setModal({ type: 'view', item: p })}><Icon name="eye" /></button>
                      <button type="button" className="is-edit" aria-label={`edit ${p.title}`} onClick={() => { setEditingPage(p); formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}><Icon name="edit" /></button>
                      <button type="button" className="is-trash" aria-label={`delete ${p.title}`} onClick={() => setModal({ type: 'delete', item: p })}><Icon name="trash" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="PageManagement-empty">No pages found. Clear the search or filters.</p>}
        </div>
        <div className="PageManagement-footer">
          <span>Showing {list.length ? start + 1 : 0} to {start + rows.length} of {list.length} pages</span>
          <div className="PageManagement-pager">
            <button type="button" aria-label="First page" disabled={current === 1} onClick={() => setPage(1)}>«</button>
            <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
            {Array.from({ length: count }, (_, i) => <button type="button" key={i} className={current === i + 1 ? 'is-current' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>)}
            <button type="button" aria-label="Next page" disabled={current === count} onClick={() => setPage(current + 1)}>›</button>
            <button type="button" aria-label="Last page" disabled={current === count} onClick={() => setPage(count)}>»</button>
            <Dropdown up value={size} options={[5, 10, 20, 50]} label={n => `${n} / page`} onChange={n => { setSize(n); setPage(1) }} />
          </div>
        </div>
      </section>

      {modal && (
        <Modal onClose={() => setModal(null)} title={{ view: 'Page preview', delete: 'Delete page' }[modal.type]}>
          {close => modal.type === 'view' ? (
              <div className="PageManagement-body">
                {modal.item.image && <img className="PageManagement-preview" src={modal.item.image} alt="" />}
                <h3>{modal.item.title}</h3>
                <small>/{modal.item.slug}, {modal.item.status}</small>
                {modal.item.description && <div className="PageManagement-content is-summary" dangerouslySetInnerHTML={{ __html: clean(modal.item.description) }} />}
                <div className="PageManagement-content" dangerouslySetInnerHTML={{ __html: clean(modal.item.content) }} />
              </div>
            ) : (
              <div className="PageManagement-body">
                <p>Delete “{modal.item.title}”? This cannot be undone.</p>
                <footer>
                  <button type="button" className="PageManagement-btn is-light" onClick={() => close()}>Cancel</button>
                  <button type="button" className="PageManagement-btn" onClick={() => close(() => remove(modal.item.id))}>Delete</button>
                </footer>
              </div>
            )}
        </Modal>
      )}
      {toast && <div className="PageManagement-toast" role="status">{toast}</div>}
    </div>
  )
}

export default PageManagement