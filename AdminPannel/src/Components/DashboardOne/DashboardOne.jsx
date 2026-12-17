import React, { useEffect, useRef, useState } from "react";
import "./DashboardOne.css";

/* Change only these numbers: the count-up runs from 0 to `value`. */
const defaultStats = [
  { key: "news", label: "Total News", value: 1248, change: 12, theme: "crimson", icon: "news" },
  { key: "categories", label: "Categories", value: 36, change: 5, theme: "wine", icon: "folder" },
  { key: "visitors", label: "Total Visitors", value: 8942, change: 18, theme: "coral", icon: "users" },
  { key: "views", label: "Page Views", value: 125000, change: 22, theme: "rose", icon: "eye", compact: true },
];

const icons = {
  news: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 9h2M12 9h5M7 12.5h2M12 12.5h5M7 16h2M12 16h5" />
    </g>
  ),
  folder: (
    <path fill="currentColor" d="M3 6.5A2.5 2.5 0 0 1 5.5 4H9l2.5 2.5h7A2.5 2.5 0 0 1 21 9v8.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500z" />
  ),
  users: (
    <g fill="currentColor">
      <circle cx="12" cy="8" r="3.4" />
      <circle cx="5" cy="10" r="2.300" />
      <circle cx="19" cy="10" r="2.300" />
      <path d="M6.500 19c0-3.600 2.400-6 5.500-6s5.500 2.400 5.500 6zM1 18c0-2.800 1.600-4.600 4-4.600.6 0 1.100.1 1.600.3C5.600 15 5 16.400 5 18zM23 18c0-2.800-1.600-4.600-4-4.600-.6 0-1.100.1-1.600.3 1 1.300 1.600 2.700 1.600 4.300z" />
    </g>
  ),
  eye: (
    <>
      <path fill="currentColor" d="M12 5c5 0 8.800 3.600 10.500 7-1.700 3.400-5.500 7-10.500 7S3.200 15.400 1.500 12C3.200 8.600 7 5 12 5z" />
      <circle cx="12" cy="12" r="4" fill="var(--eye-hole)" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </>
  ),
};

const formatValue = (n, compact) =>
  compact && n >= 1000
    ? `${Math.round(n / 1000).toLocaleString("en-US")}K`
    : Math.round(n).toLocaleString("en-US");

/* Counts from 0 to `end` once `start` is true, then stops. */
function useCountUp(end, start, duration) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(end);
      return;
    }
    let frame;
    let startTime;
    const tick = (time) => {
      startTime ??= time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(end * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end, start, duration]);

  return count;
}

const DashboardOneCard = ({ stat, start, duration }) => {
  const count = useCountUp(stat.value, start, duration);

  return (
    <article className={`DashboardOne__card DashboardOne__card--${stat.theme}`}>
      <svg className="DashboardOne__watermark" viewBox="0 0 24 24" aria-hidden="true">
        {icons[stat.icon]}
      </svg>

      <div className="DashboardOne__body">
        <span className="DashboardOne__icon" aria-hidden="true">
          <svg className="DashboardOne__iconSvg" viewBox="0 0 24 24">{icons[stat.icon]}</svg>
        </span>

        <div className="DashboardOne__content">
          <p className="DashboardOne__label">{stat.label}</p>
          <h3 className="DashboardOne__value" aria-label={formatValue(stat.value, stat.compact)}>
            {formatValue(count, stat.compact)}
          </h3>
          <span className="DashboardOne__change">↑ +{stat.change}%</span>
        </div>
      </div>
    </article>
  );
};

const DashboardOne = ({ stats = defaultStats, duration = 1800 }) => {
  const ref = useRef(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStart(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="DashboardOne" ref={ref}>
      <div className="DashboardOne__grid">
        {stats.map((stat) => (
          <DashboardOneCard key={stat.key} stat={stat} start={start} duration={duration} />
        ))}
      </div>
    </section>
  );
};

export default DashboardOne;