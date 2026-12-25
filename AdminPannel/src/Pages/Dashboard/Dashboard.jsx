import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiFileText,
  FiCheckCircle,
  FiEdit3,
  FiClock,
  FiFolder,
  FiUsers,
  FiEye,
  FiTrendingUp,
  FiRefreshCw,
  FiCalendar,
  FiArrowUpRight,
  FiAlertCircle,
  FiZap,
  FiActivity,
  FiAward,
  FiBarChart2,
  FiLayers,
  FiGlobe,
  FiMessageSquare,
} from "react-icons/fi";
import "./Dashboard.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const ANALYTICS_API = `${BASE_API}/analytics`;

const CHART_COLORS = [
  "#c81016",
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#64748b",
];

const DATE_RANGES = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "90d", label: "90 Days" },
  { key: "custom", label: "Custom" },
];

const formatNumber = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-IN").format(num);
};

const formatRelativeTime = (iso) => {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

/* Interactive SVG Line/Area Chart for Views Trend */
const TrafficLineChart = ({ data = [] }) => {
  const [hoverIdx, setHoverIdx] = useState(null);

  const width = 680;
  const height = 240;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxVal = Math.max(1, ...data.map((d) => Number(d.views) || 0));
  const stepX = data.length > 1 ? innerW / (data.length - 1) : 0;

  const points = data.map((d, i) => {
    const x = data.length > 1 ? padL + i * stepX : padL + innerW / 2;
    const y = padT + innerH - ((Number(d.views) || 0) / maxVal) * innerH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : "";

  const labelStep = Math.max(1, Math.ceil(data.length / 7));
  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const hovered = hoverIdx !== null ? points[hoverIdx] : null;

  if (!data.length) {
    return <div className="Dash__emptyChart">No traffic data for the selected range.</div>;
  }

  return (
    <div className="Dash__chartWrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="Dash__svg" role="img" aria-label="Views trend chart">
        <defs>
          <linearGradient id="dashViewsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c81016" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#c81016" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {gridTicks.map((t) => {
          const y = padT + innerH - t * innerH;
          return (
            <g key={t}>
              <line x1={padL} x2={width - padR} y1={y} y2={y} className="Dash__gridLine" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="Dash__axisText">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#dashViewsGrad)" />}
        {linePath && <path d={linePath} fill="none" stroke="#c81016" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}

        {points.map((p, i) => {
          const showLabel = i % labelStep === 0 || i === points.length - 1;
          return (
            <g
              key={p.date}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: "pointer" }}
            >
              <rect
                x={p.x - Math.max(8, stepX / 2)}
                y={padT}
                width={Math.max(16, stepX || 32)}
                height={innerH}
                fill="transparent"
              />
              {hoverIdx === i && (
                <line x1={p.x} x2={p.x} y1={padT} y2={padT + innerH} stroke="#c81016" strokeDasharray="3 3" strokeOpacity="0.5" />
              )}
              {(points.length <= 16 || hoverIdx === i || Number(p.views) > 0) && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={hoverIdx === i ? 5 : 3}
                  fill="#ffffff"
                  stroke="#c81016"
                  strokeWidth="2.2"
                />
              )}
              {showLabel && (
                <text x={p.x} y={height - 10} textAnchor="middle" className="Dash__axisText">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          className="Dash__tooltip"
          style={{
            left: `${Math.min(82, Math.max(12, (hovered.x / width) * 100))}%`,
            top: `${Math.max(8, (hovered.y / height) * 100 - 16)}%`,
          }}
        >
          <strong>{hovered.label}</strong>
          <span>{formatNumber(hovered.views)} views</span>
          <span>{formatNumber(hovered.articles)} articles</span>
        </div>
      )}
    </div>
  );
};

/* Interactive SVG Grouped Bar Chart for Publishing Stats */
const PublishingBarChart = ({ data = [] }) => {
  const [hoverIdx, setHoverIdx] = useState(null);

  // If more than 14 days, group into evenly spaced buckets for clarity
  const bars = useMemo(() => {
    if (data.length <= 14) return data;
    const chunkSize = Math.ceil(data.length / 10);
    const out = [];
    for (let i = 0; i < data.length; i += chunkSize) {
      const slice = data.slice(i, i + chunkSize);
      out.push({
        date: slice[0].date,
        label:
          slice.length > 1
            ? `${slice[0].label.split(" ")[0]}-${slice[slice.length - 1].label}`
            : slice[0].label,
        published: slice.reduce((s, d) => s + (Number(d.published) || 0), 0),
        draft: slice.reduce((s, d) => s + (Number(d.draft) || 0), 0),
      });
    }
    return out;
  }, [data]);

  const width = 560;
  const height = 240;
  const padL = 34;
  const padR = 12;
  const padT = 18;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxVal = Math.max(1, ...bars.map((b) => Math.max(b.published || 0, b.draft || 0)));
  const groupW = bars.length ? innerW / bars.length : innerW;
  const barW = Math.min(18, Math.max(6, groupW * 0.34));
  const hovered = hoverIdx !== null ? bars[hoverIdx] : null;

  if (!bars.length) {
    return <div className="Dash__emptyChart">No publishing activity in this range.</div>;
  }

  return (
    <div className="Dash__chartWrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="Dash__svg" role="img" aria-label="Publishing statistics chart">
        {[0, 0.5, 1].map((t) => {
          const y = padT + innerH - t * innerH;
          return (
            <g key={t}>
              <line x1={padL} x2={width - padR} y1={y} y2={y} className="Dash__gridLine" />
              <text x={padL - 6} y={y + 4} textAnchor="end" className="Dash__axisText">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        {bars.map((b, i) => {
          const cx = padL + i * groupW + groupW / 2;
          const pubH = ((b.published || 0) / maxVal) * innerH;
          const drfH = ((b.draft || 0) / maxVal) * innerH;
          const showLbl = bars.length <= 10 || i % Math.ceil(bars.length / 8) === 0;
          return (
            <g
              key={b.date}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: "pointer" }}
            >
              <rect
                x={cx - barW - 1}
                y={padT + innerH - pubH}
                width={barW}
                height={Math.max(0, pubH)}
                rx="3"
                fill={hoverIdx === i ? "#15803d" : "#16a34a"}
              />
              <rect
                x={cx + 1}
                y={padT + innerH - drfH}
                width={barW}
                height={Math.max(0, drfH)}
                rx="3"
                fill={hoverIdx === i ? "#d97706" : "#f59e0b"}
              />
              {showLbl && (
                <text x={cx} y={height - 10} textAnchor="middle" className="Dash__axisText">
                  {b.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          className="Dash__tooltip"
          style={{
            left: `${Math.min(82, Math.max(12, ((hoverIdx + 0.5) / bars.length) * 100))}%`,
            top: "12%",
          }}
        >
          <strong>{hovered.label}</strong>
          <span style={{ color: "#4ade80" }}>Published: {hovered.published}</span>
          <span style={{ color: "#fbbf24" }}>Draft: {hovered.draft}</span>
        </div>
      )}
    </div>
  );
};

/* Interactive SVG Doughnut Chart for Category Distribution */
const CategoryDoughnut = ({ categories = [], total = 0 }) => {
  const [activeSlice, setActiveSlice] = useState(null);
  const topCats = categories.slice(0, 7);
  const othersCount = categories.slice(7).reduce((s, c) => s + (Number(c.count) || 0), 0);
  const slices =
    othersCount > 0
      ? [
          ...topCats,
          {
            name: "Others",
            count: othersCount,
            percentage: total > 0 ? Number(((othersCount / total) * 100).toFixed(1)) : 0,
          },
        ]
      : topCats;

  const size = 200;
  const r = 74;
  const stroke = 24;
  const circumference = 2 * Math.PI * r;
  const sum = slices.reduce((s, c) => s + (Number(c.count) || 0), 0) || 1;

  let cumulative = 0;

  if (!slices.length) {
    return <div className="Dash__emptyChart">No category distribution available yet.</div>;
  }

  const focused = activeSlice !== null ? slices[activeSlice] : null;

  return (
    <div className="Dash__doughnutLayout">
      <div className="Dash__doughnutBox">
        <svg viewBox={`0 0 ${size} ${size}`} className="Dash__doughnutSvg" role="img" aria-label="Category distribution chart">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
          {slices.map((slice, idx) => {
            const frac = (Number(slice.count) || 0) / sum;
            const dash = frac * circumference;
            const offset = -cumulative * circumference;
            cumulative += frac;
            const isHovered = activeSlice === idx;
            return (
              <circle
                key={slice.name}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                strokeWidth={isHovered ? stroke + 5 : stroke}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                onMouseEnter={() => setActiveSlice(idx)}
                onMouseLeave={() => setActiveSlice(null)}
                style={{ cursor: "pointer", transition: "stroke-width 0.18s ease" }}
              />
            );
          })}
        </svg>
        <div className="Dash__doughnutCenter">
          <strong>{focused ? focused.count : total}</strong>
          <span>{focused ? focused.name : "Total News"}</span>
        </div>
      </div>

      <ul className="Dash__catLegend">
        {slices.map((slice, idx) => (
          <li
            key={slice.name}
            className={activeSlice === idx ? "is-active" : ""}
            onMouseEnter={() => setActiveSlice(idx)}
            onMouseLeave={() => setActiveSlice(null)}
          >
            <span className="Dash__dot" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }} />
            <span className="Dash__catName">{slice.name}</span>
            <span className="Dash__catCount">
              {slice.count} <small>({slice.percentage}%)</small>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ACTIVITY_META = {
  published: { label: "Published", cls: "is-green" },
  updated: { label: "Updated", cls: "is-blue" },
  news: { label: "Article", cls: "is-slate" },
  breaking: { label: "Breaking", cls: "is-red" },
  category: { label: "Category", cls: "is-purple" },
  page: { label: "Page", cls: "is-cyan" },
  author: { label: "Author", cls: "is-amber" },
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [range, setRange] = useState("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [lastSynced, setLastSynced] = useState(null);

  const fetchDashboard = useCallback(
    async (opts = { silent: false }) => {
      if (range === "custom" && (!customFrom || !customTo)) return;
      if (opts.silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      try {
        const params = new URLSearchParams({ range });
        if (range === "custom" && customFrom && customTo) {
          params.set("from", customFrom);
          params.set("to", customTo);
        }
        const res = await fetch(`${ANALYTICS_API}?${params.toString()}`);
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || "Failed to load analytics data");
        }
        setData(json.data);
        setLastSynced(new Date());
      } catch (err) {
        setError(err.message || "Unable to reach analytics server.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [range, customFrom, customTo]
  );

  // Initial + range change fetch
  useEffect(() => {
    fetchDashboard({ silent: false });
  }, [fetchDashboard]);

  // Automatic real-time sync on focus, visibility change, custom event & 30s interval
  useEffect(() => {
    const onFocus = () => fetchDashboard({ silent: true });
    const onVisibility = () => {
      if (document.visibilityState === "visible") fetchDashboard({ silent: true });
    };
    const onDataUpdated = () => fetchDashboard({ silent: true });

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("rkn:data-updated", onDataUpdated);
    const interval = setInterval(() => fetchDashboard({ silent: true }), 30000);

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("rkn:data-updated", onDataUpdated);
      clearInterval(interval);
    };
  }, [fetchDashboard]);

  const news = data?.summary?.news || {};
  const eco = data?.summary?.ecosystem || {};
  const period = data?.periodStats || {};
  const timeline = data?.timeline || [];
  const categories = data?.categoryBreakdown || [];
  const statusBreakdown = data?.statusBreakdown || [];
  const topArticles = data?.topArticles || [];
  const authorActivity = data?.authorActivity || [];
  const recentActivities = data?.recentActivities || [];

  const kpiCards = [
    {
      title: "Total News Articles",
      value: news.total || 0,
      sub: `${period.articles || 0} in period`,
      growth: period.articlesGrowth,
      icon: FiFileText,
      tone: "red",
      to: "/news",
    },
    {
      title: "Published News",
      value: news.published || 0,
      sub: `${news.total ? Math.round((news.published / news.total) * 100) : 0}% publish rate`,
      growth: period.publishedGrowth,
      icon: FiCheckCircle,
      tone: "green",
      to: "/news/published",
    },
    {
      title: "Draft News",
      value: news.draft || 0,
      sub: "Awaiting publication",
      icon: FiEdit3,
      tone: "amber",
      to: "/news/draft",
    },
    {
      title: "Pending / Scheduled",
      value: news.scheduled || 0,
      sub: "Queued for release",
      icon: FiClock,
      tone: "blue",
      to: "/news/scheduled",
    },
    {
      title: "Total Categories",
      value: eco.categories || 0,
      sub: `${eco.activeCategories || eco.categories || 0} active`,
      icon: FiFolder,
      tone: "purple",
      to: "/news",
    },
    {
      title: "Authors & Users",
      value: (eco.authors || 0) + (eco.users || 0),
      sub: `${eco.authors || 0} authors • ${eco.users || 0} users`,
      icon: FiUsers,
      tone: "cyan",
      to: "/authors-reporters",
    },
    {
      title: "Total Page Views",
      value: news.totalViews || 0,
      sub: `${formatNumber(period.views || 0)} in period`,
      growth: period.viewsGrowth,
      icon: FiEye,
      tone: "rose",
      to: "/analytics",
    },
    {
      title: "Active Breaking News",
      value: eco.activeBreakingNews || 0,
      sub: `${eco.comments || 0} comments • ${eco.pendingComments || 0} pending`,
      icon: FiZap,
      tone: "slate",
      to: "/breaking-news",
    },
  ];

  const maxTopViews = Math.max(1, ...topArticles.map((a) => a.views || 0));
  const maxStatusCount = Math.max(1, ...statusBreakdown.map((s) => s.count || 0));

  return (
    <div className="Dash">
      {/* Header & Date Filter Bar */}
      <header className="Dash__header">
        <div className="Dash__titleRow">
          <h1>Dashboard &amp; Analytics</h1>
          <span className="Dash__liveBadge">
            <span className="Dash__liveDot" />
            {refreshing ? "Syncing..." : "Live Data"}
          </span>
        </div>

        <div className="Dash__controls">
          <div className="Dash__rangePills" role="group" aria-label="Date range filter">
            <FiCalendar className="Dash__calIcon" aria-hidden="true" />
            {DATE_RANGES.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`Dash__rangeBtn ${range === opt.key ? "is-active" : ""}`}
                onClick={() => setRange(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="Dash__refreshBtn"
            onClick={() => fetchDashboard({ silent: true })}
            disabled={refreshing}
            title="Refresh dashboard data"
          >
            <FiRefreshCw className={refreshing ? "Dash__spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {/* Custom Date Range Row */}
      {range === "custom" && (
        <div className="Dash__customBar">
          <label>
            From
            <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} />
          </label>
          <label>
            To
            <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} />
          </label>
          <button
            type="button"
            className="Dash__applyBtn"
            disabled={!customFrom || !customTo}
            onClick={() => fetchDashboard({ silent: false })}
          >
            Apply Range
          </button>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="Dash__error" role="alert">
          <FiAlertCircle />
          <span>{error}</span>
          <button type="button" onClick={() => fetchDashboard({ silent: false })}>
            Retry
          </button>
        </div>
      )}

      {/* Overview KPI Cards */}
      <section className="Dash__kpiGrid" aria-label="Overview metrics">
        {loading && !data
          ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="Dash__kpiCard Dash__skeleton" />)
          : kpiCards.map((card) => {
              const Icon = card.icon;
              const showGrowth = typeof card.growth === "number";
              const isPos = (card.growth || 0) >= 0;
              return (
                <Link key={card.title} to={card.to} className="Dash__kpiCard">
                  <div className="Dash__kpiTop">
                    <span className={`Dash__kpiIcon is-${card.tone}`}>
                      <Icon />
                    </span>
                    {showGrowth && (
                      <span className={`Dash__growth ${isPos ? "is-up" : "is-down"}`}>
                        <FiTrendingUp />
                        {isPos ? "+" : ""}
                        {card.growth}%
                      </span>
                    )}
                  </div>
                  <div className="Dash__kpiValue">{formatNumber(card.value)}</div>
                  <div className="Dash__kpiTitle">{card.title}</div>
                  <div className="Dash__kpiSub">
                    <span>{card.sub}</span>
                    <FiArrowUpRight className="Dash__kpiArrow" />
                  </div>
                </Link>
              );
            })}
      </section>

      {/* Primary Charts Row */}
      <section className="Dash__grid2">
        <div className="Dash__panel">
          <div className="Dash__panelHead">
            <div>
              <h2>
                <FiTrendingUp /> Website Traffic &amp; Views Trend
              </h2>
              <p>Date-wise article views across the selected period</p>
            </div>
            <span className="Dash__pill">{formatNumber(period.views || 0)} views</span>
          </div>
          {loading && !data ? <div className="Dash__chartSkeleton" /> : <TrafficLineChart data={timeline} />}
        </div>

        <div className="Dash__panel">
          <div className="Dash__panelHead">
            <div>
              <h2>
                <FiBarChart2 /> Publishing Statistics
              </h2>
              <p>Published vs. Draft articles comparison</p>
            </div>
            <div className="Dash__miniLegend">
              <span><i style={{ background: "#16a34a" }} /> Published</span>
              <span><i style={{ background: "#f59e0b" }} /> Draft</span>
            </div>
          </div>
          {loading && !data ? <div className="Dash__chartSkeleton" /> : <PublishingBarChart data={timeline} />}
        </div>
      </section>

      {/* Category Distribution & Content Status */}
      <section className="Dash__grid2">
        <div className="Dash__panel">
          <div className="Dash__panelHead">
            <div>
              <h2>
                <FiLayers /> Category-Wise Distribution
              </h2>
              <p>Share of active articles by category</p>
            </div>
            <span className="Dash__pill">{categories.length} categories</span>
          </div>
          {loading && !data ? (
            <div className="Dash__chartSkeleton" />
          ) : (
            <CategoryDoughnut categories={categories} total={news.total - (news.trash || 0)} />
          )}
        </div>

        <div className="Dash__panel">
          <div className="Dash__panelHead">
            <div>
              <h2>
                <FiGlobe /> Content Status &amp; Ecosystem
              </h2>
              <p>Lifecycle comparison and connected modules</p>
            </div>
          </div>

          <div className="Dash__statusBars">
            {statusBreakdown.map((item) => (
              <div key={item.key} className="Dash__statusRow">
                <div className="Dash__statusLabel">
                  <span>{item.label}</span>
                  <strong>{formatNumber(item.count)}</strong>
                </div>
                <div className="Dash__barTrack">
                  <div
                    className="Dash__barFill"
                    style={{
                      width: `${Math.round(((item.count || 0) / maxStatusCount) * 100)}%`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="Dash__ecoStrip">
            <Link to="/gallery" className="Dash__ecoItem">
              <strong>{formatNumber(eco.gallery || 0)}</strong>
              <span>Gallery</span>
            </Link>
            <Link to="/advertisements" className="Dash__ecoItem">
              <strong>{formatNumber(eco.activeAdvertisements || 0)}</strong>
              <span>Active Ads</span>
            </Link>
            <Link to="/products" className="Dash__ecoItem">
              <strong>{formatNumber(eco.products || 0)}</strong>
              <span>Products</span>
            </Link>
            <Link to="/products/orders" className="Dash__ecoItem">
              <strong>{formatNumber(eco.orders || 0)}</strong>
              <span>Orders</span>
            </Link>
            <Link to="/products/enquiries" className="Dash__ecoItem">
              <strong>{formatNumber(eco.enquiries || 0)}</strong>
              <span>Enquiries</span>
            </Link>
            <Link to="/seo-settings" className="Dash__ecoItem">
              <strong>{data?.summary?.seo?.healthPercent || 0}%</strong>
              <span>SEO Health</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Top 10 Articles Table */}
      <section className="Dash__panel">
        <div className="Dash__panelHead">
          <div>
            <h2>
              <FiAward /> Top 10 Most-Viewed Articles
            </h2>
            <p>Highest performing stories ranked by live view count</p>
          </div>
          <Link to="/news" className="Dash__viewAll">
            View All News <FiArrowUpRight />
          </Link>
        </div>

        <div className="Dash__tableWrap">
          <table className="Dash__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Article Title</th>
                <th>Category</th>
                <th>Author</th>
                <th>Status</th>
                <th>Views</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {!topArticles.length ? (
                <tr>
                  <td colSpan="7" className="Dash__tableEmpty">
                    No articles published yet.
                  </td>
                </tr>
              ) : (
                topArticles.map((art, idx) => (
                  <tr key={art.id || idx}>
                    <td>
                      <span className={`Dash__rank ${idx < 3 ? `is-top${idx + 1}` : ""}`}>
                        {idx + 1}
                      </span>
                    </td>
                    <td className="Dash__artTitle">{art.title}</td>
                    <td>
                      <span className="Dash__catChip">{art.category}</span>
                    </td>
                    <td>{art.author}</td>
                    <td>
                      <span className={`Dash__statusChip is-${String(art.status).toLowerCase()}`}>
                        {art.status}
                      </span>
                    </td>
                    <td>
                      <div className="Dash__viewCell">
                        <strong>{formatNumber(art.views)}</strong>
                        <div className="Dash__miniBar">
                          <div
                            style={{
                              width: `${Math.max(4, Math.round(((art.views || 0) / maxTopViews) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <Link to={`/news/add?edit=${art.id}`} className="Dash__editLink">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Author Activity + Recent Activities */}
      <section className="Dash__grid2">
        <div className="Dash__panel">
          <div className="Dash__panelHead">
            <div>
              <h2>
                <FiMessageSquare /> Author &amp; Reporter Activity
              </h2>
              <p>Article output and total readership per contributor</p>
            </div>
            <Link to="/authors-reporters" className="Dash__viewAll">
              Manage <FiArrowUpRight />
            </Link>
          </div>

          {!authorActivity.length ? (
            <div className="Dash__emptyChart">No author activity recorded yet.</div>
          ) : (
            <ul className="Dash__authorList">
              {authorActivity.map((author) => (
                <li key={author.name} className="Dash__authorRow">
                  <div className="Dash__avatar">
                    {author.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() || "")
                      .join("") || "A"}
                  </div>
                  <div className="Dash__authorInfo">
                    <strong>{author.name}</strong>
                    <span>
                      {author.published} published • {author.draft} draft
                    </span>
                  </div>
                  <div className="Dash__authorStats">
                    <strong>{formatNumber(author.views)}</strong>
                    <span>views</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="Dash__panel">
          <div className="Dash__panelHead">
            <div>
              <h2>
                <FiActivity /> Recent Activities
              </h2>
              <p>Latest updates across articles, breaking alerts, categories &amp; pages</p>
            </div>
          </div>

          {!recentActivities.length ? (
            <div className="Dash__emptyChart">No recent activities found.</div>
          ) : (
            <ul className="Dash__activityList">
              {recentActivities.map((act) => {
                const badge = ACTIVITY_META[act.type] || ACTIVITY_META.news;
                return (
                  <li key={act.id}>
                    <Link to={act.link || "/"} className="Dash__activityItem">
                      <span className={`Dash__actBadge ${badge.cls}`}>{badge.label}</span>
                      <div className="Dash__actBody">
                        <strong>{act.title}</strong>
                        <span>{act.meta}</span>
                      </div>
                      <time className="Dash__actTime">{formatRelativeTime(act.timestamp)}</time>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
