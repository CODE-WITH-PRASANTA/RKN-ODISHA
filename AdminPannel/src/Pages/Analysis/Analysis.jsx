import React, { useEffect, useState } from 'react'
import AnalysisMain from '../../Components/AnalysisMain/AnalysisMain'
import AnalysisTwo from '../../Components/AnalysisTwo/AnalysisTwo'
import AnalysisThree from '../../Components/AnalysisThree/AnalysisThree'

const BASE_API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const API_ANALYTICS = `${BASE_API}/analytics`
const PALETTE = ['#f5092f', '#1668f5', '#ff9500', '#07a455', '#8b5cf6', '#06b6d4']

const Analysis = () => {
  const [stats, setStats] = useState(undefined)
  const [content, setContent] = useState(undefined)
  const [totalArticles, setTotalArticles] = useState(undefined)

  useEffect(() => {
    let active = true
    fetch(API_ANALYTICS)
      .then((res) => res.json())
      .then((json) => {
        if (!active || !json?.success || !json?.data) return
        const d = json.data
        if (Array.isArray(d.stats) && d.stats.length) {
          setStats(
            d.stats.map((item) => ({
              title: item?.title || 'Metric',
              value: Number.isFinite(Number(item?.value)) ? Number(item.value) : 0,
              growth: Number.isFinite(Number(item?.growth)) ? Number(item.growth) : 0,
              icon: item?.icon || 'views',
            }))
          )
        }
        const total = Number(d?.summary?.news?.total)
        if (!Number.isNaN(total) && total >= 0) {
          setTotalArticles(total)
        }
        if (Array.isArray(d.categoryBreakdown) && d.categoryBreakdown.length) {
          const sum = d.categoryBreakdown.reduce((acc, item) => acc + (Number(item?.count) || 0), 0)
          if (sum > 0) {
            setContent(
              d.categoryBreakdown.map((item, idx) => ({
                name: item?.name || 'Uncategorized',
                value: Number((((Number(item?.count) || 0) / sum) * 100).toFixed(1)),
                color: PALETTE[idx % PALETTE.length],
              }))
            )
          }
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <AnalysisMain stats={stats} />
      <AnalysisTwo content={content} totalArticles={totalArticles} />
      <AnalysisThree />
    </>
  )
}

export default Analysis
