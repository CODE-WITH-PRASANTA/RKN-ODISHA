import React, { useEffect, useId, useRef, useState } from "react";
import "./DashboardTwo.css";

/* Sample data: replace with your API data. views are real counts. */
const toPoints = (labels, values) => labels.map((label, i) => ({ label, views: values[i] * 1000 }));

const sampleRanges = {
  "Last 7 Days": toPoints(
    ["Nov 24", "Nov 25", "Nov 26", "Nov 27", "Nov 28", "Nov 29", "Nov 30"],
    [58, 66, 75, 71, 62, 54, 47]
  ),
  "Last 30 Days": toPoints(
    ["Nov 1", "Nov 3", "Nov 6", "Nov 9", "Nov 12", "Nov 14", "Nov 17", "Nov 19", "Nov 22", "Nov 25", "Nov 27", "Nov 30"],
    [42, 37, 56, 37, 59, 49, 89, 72, 58, 75, 58, 47]
  ),
  "Last 90 Days": toPoints(
    ["Sep 1", "Sep 15", "Oct 1", "Oct 15", "Nov 1", "Nov 15", "Nov 30"],
    [31, 48, 43, 67, 55, 82, 74]
  ),
};

const sampleCategories = [
  { name: "Politics", percent: 32.5, color: "#e5172f" },
  { name: "Business", percent: 28.1, color: "#ff7a2f" },
  { name: "Technology", percent: 18.7, color: "#ff9aa2" },
  { name: "Entertainment", percent: 12.3, color: "#27304d" },
  { name: "Others", percent: 8.4, color: "#a7a9b4" },
];

const actions = [
  { key: "add-news", label: "Add News", color: "#e5172f", path: "M6 3h8l4 4v14H6zM9 11h6M9 15h6" },
  { key: "add-category", label: "Add Category", color: "#d42a22", path: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6" },
  { key: "upload-media", label: "Upload Media", color: "#b30f45", path: "M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M15.5 9h.01" },
  { key: "settings", label: "Settings", color: "#8f0d25", path: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" },
];

const shortViews = (n) => `${Math.round(n / 1000)}K`;

/* Measures the chart box so the SVG is drawn at its real size. */
function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}

const DashboardTwoChart = ({ data }) => {
  const [ref, { width, height }] = useSize();
  const [hover, setHover] = useState(null);
  const gradientId = useId();

  const peak = data.reduce((best, d, i) => (d.views > data[best].views ? i : best), 0);
  const active = hover !== null && hover < data.length ? hover : peak;
  const max = Math.max(25000, Math.ceil(data[peak].views / 25000) * 25000);

  const left = 40, right = 10, top = 44, bottom = 28;
  const plotWidth = Math.max(width - left - right, 1);
  const plotHeight = Math.max(height - top - bottom, 1);
  const x = (i) => left + (i / Math.max(data.length - 1, 1)) * plotWidth;
  const y = (v) => top + plotHeight - (v / max) * plotHeight;

  const line = data
    .map((d, i) => {
      if (i === 0) return `M${x(0)},${y(d.views)}`;
      const mid = (x(i - 1) + x(i)) / 2;
      return `C${mid},${y(data[i - 1].views)} ${mid},${y(d.views)} ${x(i)},${y(d.views)}`;
    })
    .join(" ");

  const labelStep = Math.ceil((data.length - 1) / (width < 420 ? 3 : 5)) || 1;

  const handlePointer = (e) => {
    const offset = e.clientX - e.currentTarget.getBoundingClientRect().left - left;
    const index = Math.round((offset / plotWidth) * (data.length - 1));
    setHover(Math.min(Math.max(index, 0), data.length - 1));
  };

  const handleKey = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setHover(Math.min(Math.max(active + step, 0), data.length - 1));
  };

  const tooltipX = Math.min(Math.max(x(active), 62), width - 62);

  return (
    <div className="DashboardTwo__chartBox" ref={ref}>
      {width > 0 && (
        <svg
          className="DashboardTwo__chart"
          width={width}
          height={height}
          tabIndex="0"
          role="img"
          aria-label={`Views chart. ${data[active].label}: ${data[active].views.toLocaleString("en-US")} views`}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHover(null)}
          onKeyDown={handleKey}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e5172f" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#e5172f" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line className="DashboardTwo__gridLine" x1={left} x2={width - right} y1={y(max * t)} y2={y(max * t)} />
              <text className="DashboardTwo__axis" x={left - 8} y={y(max * t) + 4} textAnchor="end">
                {t === 0 ? "0" : `${+((max * t) / 1000).toFixed(1)}k`}
              </text>
            </g>
          ))}

          {data.map((d, i) =>
            i % labelStep === 0 ? (
              <text key={d.label} className="DashboardTwo__axis" x={x(i)} y={height - 6} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}>
                {d.label}
              </text>
            ) : null
          )}

          <path d={`${line} L${x(data.length - 1)},${y(0)} L${left},${y(0)}Z`} fill={`url(#${gradientId})`} />
          <path className="DashboardTwo__line" d={line} pathLength="1" />
          <line className="DashboardTwo__guide" x1={x(active)} x2={x(active)} y1={y(data[active].views)} y2={y(0)} />

          {data.map((d, i) => (
            <circle key={d.label} className="DashboardTwo__point" cx={x(i)} cy={y(d.views)} r={i === active ? 6.5 : 4} />
          ))}
        </svg>
      )}

      {width > 0 && (
        <div className="DashboardTwo__tooltip" style={{ left: tooltipX, top: y(data[active].views) - 14 }}>
          <strong>{shortViews(data[active].views)} Views</strong>
          <span>{data[active].label}</span>
        </div>
      )}
    </div>
  );
};

const DashboardTwoDonut = ({ categories, total }) => {
  const [active, setActive] = useState(null);
  let offset = 0;

  return (
    <div className="DashboardTwo__donutWrap">
      <div className="DashboardTwo__donut">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {categories.map((c, i) => {
            const start = offset;
            offset += c.percent;
            return (
              <circle
                key={c.name}
                className="DashboardTwo__slice"
                cx="60" cy="60" r="47" pathLength="100"
                stroke={c.color}
                strokeWidth={active === i ? 23 : 18}
                strokeDasharray={`${c.percent - 0.6} ${100 - c.percent + 0.6}`}
                strokeDashoffset={-start}
                opacity={active === null || active === i ? 1 : 0.35}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
              />
            );
          })}
        </svg>
        <div className="DashboardTwo__center">
          <strong>
            {(active === null ? total : Math.round((total * categories[active].percent) / 100)).toLocaleString("en-US")}
          </strong>
          <span>{active === null ? "Total" : categories[active].name}</span>
        </div>
      </div>

      <ul className="DashboardTwo__legend">
        {categories.map((c, i) => (
          <li key={c.name}>
            <button
              type="button"
              className={`DashboardTwo__legendItem ${active === i ? "DashboardTwo__legendItem--active" : ""}`}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <i className="DashboardTwo__dot" style={{ background: c.color }} />
              <span>{c.name}</span>
              <strong>{c.percent}%</strong>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const DashboardTwo = ({
  ranges = sampleRanges,
  categories = sampleCategories,
  totalNews = 1248,
  websiteUrl = "/",
  onAction = (key) => console.log("Quick action:", key),
}) => {
  const [range, setRange] = useState(ranges["Last 30 Days"] ? "Last 30 Days" : Object.keys(ranges)[0]);

  return (
    <section className="DashboardTwo">
      <div className="DashboardTwo__grid">
        <article className="DashboardTwo__card DashboardTwo__card--analytics">
          <header className="DashboardTwo__header">
            <h2 className="DashboardTwo__title">Analytics Overview</h2>
            <select className="DashboardTwo__select" value={range} onChange={(e) => setRange(e.target.value)} aria-label="Date range">
              {Object.keys(ranges).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </header>
          <DashboardTwoChart key={range} data={ranges[range]} />
        </article>

        <article className="DashboardTwo__card DashboardTwo__card--category">
          <header className="DashboardTwo__header">
            <h2 className="DashboardTwo__title">News by Category</h2>
          </header>
          <DashboardTwoDonut categories={categories} total={totalNews} />
        </article>

        <div className="DashboardTwo__side">
          <article className="DashboardTwo__card">
            <header className="DashboardTwo__header">
              <h2 className="DashboardTwo__title">Quick Actions</h2>
            </header>
            <div className="DashboardTwo__actions">
              {actions.map((a) => (
                <button key={a.key} type="button" className="DashboardTwo__action" style={{ "--action": a.color }} onClick={() => onAction(a.key)}>
                  <span className="DashboardTwo__actionIcon">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={a.path} /></svg>
                  </span>
                  {a.label}
                </button>
              ))}
            </div>
          </article>

          <div className="DashboardTwo__banner">
            <h3>RKN Odisha</h3>
            <p>Read. Learn. Grow.</p>
            <a className="DashboardTwo__bannerLink" href={websiteUrl} target="_blank" rel="noreferrer">
              View Website →
            </a>
            <svg className="DashboardTwo__mic" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="8" y="2" width="8" height="12" rx="4" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardTwo;