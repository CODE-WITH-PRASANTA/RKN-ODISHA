import React, { useEffect, useState, useCallback } from 'react';
import './Topbar.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const BREAKING_API = `${API_BASE}/breaking-news?status=Active`;
const ROTATE_MS = 5000;

const isSafeExternalUrl = (value) => {
  if (!value) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isInternalUrl = (value) =>
  typeof value === 'string' && value.trim().startsWith('/');

const ArrowUpRight = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

const Topbar = () => {
  const [headlines, setHeadlines] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadBreakingNews = async () => {
      try {
        const res = await fetch(BREAKING_API);
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !Array.isArray(data)) return;

        const activeOnly = data.filter(
          (item) => item && item.title && String(item.status).toLowerCase() === 'active'
        );
        setHeadlines(activeOnly);
        setActiveIndex((prev) => (activeOnly.length ? prev % activeOnly.length : 0));
      } catch {
        if (!cancelled) setHeadlines([]);
      }
    };

    loadBreakingNews();
    const pollId = setInterval(loadBreakingNews, 60000);
    return () => {
      cancelled = true;
      clearInterval(pollId);
    };
  }, []);

  const hasMultiple = headlines.length > 1;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (headlines.length ? (prev + 1) % headlines.length : 0));
  }, [headlines.length]);

  useEffect(() => {
    if (!hasMultiple || paused) return undefined;
    const timer = setInterval(goNext, ROTATE_MS);
    return () => clearInterval(timer);
  }, [hasMultiple, paused, goNext, activeIndex]);

  if (!headlines.length) return null;

  const current = headlines[activeIndex] || headlines[0];
  const rawUrl = (current.url || current.link || '').trim();
  const hasExternal = isSafeExternalUrl(rawUrl);
  const hasInternal = isInternalUrl(rawUrl);
  const hasLink = hasExternal || hasInternal;
  const desc = (current.description || '').trim();

  const renderHeadlineContent = () => (
    <>
      {current.category && (
        <span className="Topbar-category">{current.category}</span>
      )}
      <span className="Topbar-title">{current.title}</span>
      {desc && desc.toLowerCase() !== current.title.trim().toLowerCase() && (
        <span className="Topbar-desc">— {desc}</span>
      )}
      {hasLink && (
        <span className="Topbar-cta">
          Read <ArrowUpRight />
        </span>
      )}
    </>
  );

  return (
    <div
      className="Topbar"
      role="region"
      aria-label="Breaking News"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="Topbar-inner">
        {/* Left Broadcast Badge */}
        <div className="Topbar-label" aria-hidden="true">
          <span className="Topbar-live-dot" />
          <span>Breaking</span>
        </div>

        {/* Single Clean Spotlight Stage (No Repetition) */}
        <div className="Topbar-stage">
          <div
            key={current.id || current._id || activeIndex}
            className="Topbar-slide"
          >
            {hasExternal ? (
              <a
                href={rawUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="Topbar-link"
                title={desc || current.title}
              >
                {renderHeadlineContent()}
              </a>
            ) : hasInternal ? (
              <a
                href={rawUrl}
                className="Topbar-link"
                title={desc || current.title}
              >
                {renderHeadlineContent()}
              </a>
            ) : (
              <div className="Topbar-text" title={desc || current.title}>
                {renderHeadlineContent()}
              </div>
            )}
          </div>
        </div>

        {/* Right Live Status (rotation runs automatically in the background) */}
        <div className="Topbar-controls">
          <span className="Topbar-liveTag" aria-hidden="true">
            <span className="Topbar-liveTagDot" />
            Live Update
          </span>
        </div>
      </div>

      {/* Subtle auto-advance progress bar when multiple headlines exist */}
      {hasMultiple && !paused && (
        <div
          key={`bar-${activeIndex}`}
          className="Topbar-progress"
          style={{ animationDuration: `${ROTATE_MS}ms` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default Topbar;
