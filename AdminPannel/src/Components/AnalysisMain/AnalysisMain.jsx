import React, { useEffect, useRef, useState } from 'react'
import './AnalysisMain.css'

const STATS = [
  { title: 'Total Page Views', value: 245760, growth: 12.5, icon: 'views' },
  { title: 'Total Visitors', value: 98672, growth: 18.7, icon: 'visitors' },
  { title: 'Total Articles', value: 1248, growth: 5.3, icon: 'articles' },
  { title: 'Total Comments', value: 12876, growth: 9.1, icon: 'comments' },
]

const ICONS = {
  views: <>
    <path d="M1.5 12S5.5 4.5 12 4.5 22.500 12 22.500 12 18.500 19.500 12 19.500 1.500 12 1.500 12z" />
    <circle className="AnalysisMain-cut" cx="12" cy="12" r="4.6" />
    <circle cx="12" cy="12" r="2.2" />
  </>,
  visitors: <>
    <circle cx="12" cy="7" r="3.5" /><circle cx="4.8" cy="9" r="2.5" /><circle cx="19.2" cy="9" r="2.5" />
    <path d="M6 20v-2.500c0-3 2.700-5.500 6-5.500s6 2.500 6 5.500V20zM0.500 18v-2c0-2.200 1.900-3.700 4.300-3.700.8 0 1.500.2 2.100.5C5.500 14.100 4.700 15.800 4.700 18zM23.500 18v-2c0-2.200-1.900-3.700-4.300-3.700-.8 0-1.500.2-2.100.5 1.400 1.300 2.200 3 2.200 5.200z" />
  </>,
  articles: <>
    <path d="M4 2h11l5 5v15H4z" />
    <path className="AnalysisMain-line" d="M8 8h5M8 12h8M8 16h8" />
  </>,
  comments: <>
    <path d="M3 3h18a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-9l-5 4v-4H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
    <path className="AnalysisMain-line" d="M7 8.500h10M7 12.500h7" />
  </>,
}

const Icon = ({ name, className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>
)

// Counts from 0 to the value once, then stops on the exact number
const useCountUp = (target, run, duration = 1800) => {
  const [number, setNumber] = useState(0)
  useEffect(() => {
    if (!run) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setNumber(target)
    let frame, begin
    const step = now => {
      begin ??= now
      const progress = Math.min((now - begin) / duration, 1)
      setNumber(target * (1 - Math.pow(1 - progress, 3)))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, run, duration])
  return number
}

const toSafeNum = n => {
  const parsed = Number(typeof n === 'string' ? n.replace(/,/g, '') : n)
  return Number.isFinite(parsed) ? parsed : 0
}

const Card = ({ stat, index, run }) => {
  const safeVal = toSafeNum(stat.value)
  const safeGrowth = toSafeNum(stat.growth)
  const value = useCountUp(safeVal, run)
  const growth = useCountUp(safeGrowth, run)
  const down = safeGrowth < 0
  return (
    <article className="AnalysisMain-card" style={{ '--delay': `${index * 0.12}s` }}
      aria-label={`${stat.title}: ${safeVal.toLocaleString('en-US')}, ${down ? 'down' : 'up'} ${Math.abs(safeGrowth)}%`}>
      <span className="AnalysisMain-badge"><Icon name={stat.icon} className="AnalysisMain-icon" /></span>
      <div className="AnalysisMain-info" aria-hidden="true">
        <span className="AnalysisMain-title">{stat.title}</span>
        <strong className="AnalysisMain-value">{Math.round(value).toLocaleString('en-US')}</strong>
        <span className={`AnalysisMain-growth ${down ? 'is-down' : ''}`}>{down ? '↓' : '↑'} {Math.abs(growth).toFixed(1)}%</span>
      </div>
      {stat.icon === 'views'
        ? <div className="AnalysisMain-bars" aria-hidden="true">{[38, 55, 46, 100, 80, 50].map((height, i) => <i key={i} style={{ height: `${height}%`, '--i': i }} />)}</div>
        : <Icon name={stat.icon} className="AnalysisMain-art" />}
    </article>
  )
}

const AnalysisMain = ({ stats = STATS }) => {
  const [run, setRun] = useState(false)
  const root = useRef(null)

  // Start when the cards first appear on screen
  useEffect(() => {
    if (!window.IntersectionObserver) return setRun(true)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setRun(true)
      observer.disconnect()
    }, { threshold: 0.2 })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className={`AnalysisMain ${run ? 'is-running' : ''}`} ref={root} aria-label="Analytics summary">
      <div className="AnalysisMain-grid">
        {stats.map((stat, index) => <Card key={stat.title} stat={stat} index={index} run={run} />)}
      </div>
    </section>
  )
}

export default AnalysisMain