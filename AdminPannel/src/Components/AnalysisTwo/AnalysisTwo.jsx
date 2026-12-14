import React, { useEffect, useRef, useState } from 'react'
import './AnalysisTwo.css'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
// Dates counted back from 5 Jan 2027, the last day shown in the design
const dates = (length, gap) => Array.from({ length }, (_, i) => {
  const d = new Date(2027, 0, 5 - Math.round((length - 1 - i) * gap))
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
})
// values are in thousands
const series = (labels, views, visitors, every = 1) => ({ labels, views, visitors, every })

const TRAFFIC = {
  '7 Days': series(dates(7, 1), [96, 108, 117, 106, 110, 128, 125], [66, 73, 77, 70, 72, 85, 85]),
  '30 Days': series(dates(21, 1.5),
    [84, 77, 76, 87, 99, 103, 95, 82, 85, 105, 105, 83, 83, 96, 101, 106, 117, 106, 110, 128, 125],
    [52, 50, 47, 53, 61, 64, 58, 50, 52, 68, 69, 53, 53, 62, 66, 72, 77, 70, 72, 85, 85], 2),
  '3 Months': series(dates(13, 7), [520, 560, 540, 610, 650, 620, 690, 710, 680, 740, 790, 820, 860], [330, 350, 340, 390, 410, 395, 440, 450, 430, 480, 510, 530, 560], 2),
  '1 Year': series([...MONTHS.slice(1), 'Jan'], [1900, 2100, 2050, 2400, 2300, 2600, 2750, 2700, 3000, 3200, 3400, 3650], [1200, 1300, 1280, 1500, 1450, 1650, 1700, 1690, 1900, 2000, 2150, 2300]),
}
const CONTENT = [
  { name: 'News', value: 36.5, color: '#f5092f' },
  { name: 'Business', value: 28.1, color: '#1668f5' },
  { name: 'Sports', value: 18.3, color: '#ff9500' },
  { name: 'Others', value: 16.1, color: '#07a455' },
]
const LINES = [
  { key: 'views', name: 'Page Views', color: '#f5092f' },
  { key: 'visitors', name: 'Unique Visitors', color: '#1668f5' },
]

const short = n => n >= 1000 ? `${+(n / 1000).toFixed(2)}M` : `${n}K`
const niceStep = max => {
  const raw = max / 3, power = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 2.5, 5, 10].find(m => m * power >= raw) * power
}
const smooth = points => points.reduce((path, [x, y], i) => {
  if (!i) return `M${x},${y}`
  const before = points[i - 2] || points[i - 1], from = points[i - 1], after = points[i + 1] || [x, y]
  const c1 = [from[0] + (x - before[0]) / 8, from[1] + (y - before[1]) / 8]
  const c2 = [x - (after[0] - from[0]) / 8, y - (after[1] - from[1]) / 8]
  return `${path} C${c1} ${c2} ${x},${y}`
}, '')

const TrafficChart = ({ data, hidden }) => {
  const box = useRef(null)
  const [width, setWidth] = useState(560)
  const [active, setActive] = useState(null)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const height = width < 450 ? 210 : 170
  const left = 42, right = 10, top = 10, bottom = 28
  const shown = LINES.filter(line => !hidden.includes(line.key))
  const step = niceStep(Math.max(1, ...shown.flatMap(line => data[line.key])))
  const max = step * 3
  const last = data.labels.length - 1
  const x = i => left + 6 + (i * (width - left - right - 6)) / Math.max(1, last)
  const y = v => top + (1 - v / max) * (height - top - bottom)
  // fewer date labels on narrow screens so they never overlap
  const every = Math.max(data.every, Math.ceil((last + 1) / Math.max(2, Math.floor(width / 52))))

  const move = e => {
    const offset = e.clientX - box.current.getBoundingClientRect().left
    setActive(Math.max(0, Math.min(last, Math.round(((offset - x(0)) / (x(last) - x(0))) * last))))
  }
  const keys = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    setActive(i => Math.max(0, Math.min(last, (i ?? 0) + (e.key === 'ArrowRight' ? 1 : -1))))
  }

  return (
    <div className="AnalysisTwo-plot" ref={box}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} tabIndex={0} role="img"
        aria-label="Website traffic line chart. Use left and right arrow keys to read values."
        onPointerMove={move} onPointerDown={move} onPointerLeave={() => setActive(null)} onKeyDown={keys} onBlur={() => setActive(null)}>
        <defs>
          {LINES.map(line => (
            <linearGradient key={line.key} id={`AnalysisTwo-${line.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={line.color} stopOpacity=".24" />
              <stop offset="1" stopColor={line.color} stopOpacity=".02" />
            </linearGradient>
          ))}
        </defs>
        {[0, 1, 2, 3].map(n => (
          <g key={n}>
            <line className="AnalysisTwo-rule" x1={left} x2={width - right} y1={y(n * step)} y2={y(n * step)} />
            <text x={left - 8} y={y(n * step) + 3} textAnchor="end">{n ? short(+(n * step).toFixed(2)) : 0}</text>
          </g>
        ))}
        {data.labels.map((label, i) => (last - i) % every === 0 && (
          <g key={i}>
            <line className="AnalysisTwo-rule" x1={x(i)} x2={x(i)} y1={top} y2={y(0)} />
            <text x={x(i)} y={height - 7} textAnchor={i === last ? 'end' : 'middle'}>{label}</text>
          </g>
        ))}
        {shown.map(line => {
          const points = data[line.key].map((v, i) => [x(i), y(v)])
          const path = smooth(points)
          return (
            <g key={line.key}>
              <path className="AnalysisTwo-area" d={`${path} L${x(last)},${y(0)} L${x(0)},${y(0)}Z`} fill={`url(#AnalysisTwo-${line.key})`} />
              <path className="AnalysisTwo-line" d={path} stroke={line.color} pathLength="1" />
              {points.map(([px, py], i) => (
                <circle className="AnalysisTwo-dot" key={i} cx={px} cy={py} r={active === i ? 6 : width < 450 ? 2.5 : 4}
                  fill={line.color} style={{ animationDelay: `${(i / last) * 1.2}s` }} />
              ))}
            </g>
          )
        })}
        {active !== null && active <= last && <line className="AnalysisTwo-cursor" x1={x(active)} x2={x(active)} y1={top} y2={y(0)} />}
      </svg>
      {active !== null && active <= last && (
        <div className="AnalysisTwo-tip" style={{ left: Math.max(70, Math.min(width - 70, x(active))) }}>
          <b>{data.labels[active]}</b>
          {shown.map(line => <span key={line.key}><i style={{ background: line.color }} />{line.name}: {short(data[line.key][active])}</span>)}
        </div>
      )}
    </div>
  )
}

const Donut = ({ items, total, run }) => {
  const [active, setActive] = useState(null)
  const [count, setCount] = useState(0)
  const sum = items.reduce((all, item) => all + item.value, 0)

  useEffect(() => {
    if (!run) return
    let frame, begin
    const tick = now => {
      begin ??= now
      const progress = Math.min((now - begin) / 1500, 1)
      setCount(Math.round(total * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run, total])

  let offset = 0
  return (
    <div className="AnalysisTwo-performance">
      <div className="AnalysisTwo-donut">
        <svg viewBox="0 0 160 160" role="img" aria-label={items.map(i => `${i.name} ${i.value}%`).join(', ')}>
          {items.map((item, i) => {
            const size = (item.value / sum) * 100
            const start = offset
            offset += size
            return (
              <circle key={item.name} cx="80" cy="80" r="60" pathLength="100" stroke={item.color}
                className={`AnalysisTwo-slice ${active === i ? 'is-active' : ''} ${active !== null && active !== i ? 'is-faded' : ''}`}
                strokeDasharray={`${run ? size - 0.5 : 0} 100`} strokeDashoffset={-start}
                transform="rotate(-90 80 80)" onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)} />
            )
          })}
        </svg>
        <div className="AnalysisTwo-center">
          <strong>{active === null ? count.toLocaleString('en-US') : `${items[active].value}%`}</strong>
          <span>{active === null ? 'Articles' : items[active].name}</span>
        </div>
      </div>
      <ul className="AnalysisTwo-list">
        {items.map((item, i) => (
          <li key={item.name}>
            <button type="button" className={active === i ? 'is-active' : ''} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(i)}>
              <i style={{ background: item.color }} /><span>{item.name}</span><b>{item.value}%</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const AnalysisTwo = ({ traffic = TRAFFIC, content = CONTENT, totalArticles = 1248 }) => {
  const [range, setRange] = useState(traffic['30 Days'] ? '30 Days' : Object.keys(traffic)[0])
  const [hidden, setHidden] = useState([])
  const [run, setRun] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setRun(true)
      observer.disconnect()
    }, { threshold: 0.2 })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  // keep at least one line visible
  const toggle = key => setHidden(list => list.includes(key) ? list.filter(k => k !== key) : list.length ? list : [key])

  return (
    <div className={`AnalysisTwo ${run ? 'is-running' : ''}`} ref={root}>
      <div className="AnalysisTwo-grid">
        <section className="AnalysisTwo-card">
          <header className="AnalysisTwo-header">
            <h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21v-9M10 21V4M16 21v-7M21 21V8" /></svg>Website Traffic Overview</h2>
            <div className="AnalysisTwo-tabs">
              {Object.keys(traffic).map(name => (
                <button type="button" key={name} aria-pressed={range === name} onClick={() => setRange(name)}>{name}</button>
              ))}
            </div>
          </header>
          <div className="AnalysisTwo-legend">
            {LINES.map(line => (
              <button type="button" key={line.key} aria-pressed={!hidden.includes(line.key)} onClick={() => toggle(line.key)}>
                <i style={{ background: line.color }} />{line.name}
              </button>
            ))}
          </div>
          {/* the key replays the drawing animation when the range changes */}
          <TrafficChart key={range} data={traffic[range]} hidden={hidden} />
        </section>

        <section className="AnalysisTwo-card">
          <header className="AnalysisTwo-header">
            <h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3a9 9 0 1 0 10 10H11zM15 2v7h7a7 7 0 0 0-7-7z" /></svg>Content Performance</h2>
          </header>
          <Donut items={content} total={totalArticles} run={run} />
        </section>
      </div>
    </div>
  )
}

export default AnalysisTwo