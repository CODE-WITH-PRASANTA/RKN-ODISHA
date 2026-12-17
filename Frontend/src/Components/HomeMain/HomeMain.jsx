import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchActiveAdvertisements,
  fetchPublishedNews,
  formatTimeAgo,
  getArticleLink,
  resolveNewsImage,
} from '../../utils/newsStore';
import './HomeMain.css';

import home1 from '../../assets/post-1.webp';
import home2 from '../../assets/post-2.webp';
import home3 from '../../assets/post-3.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const ChevronLeftIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const CommentIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const HomeMain = () => {
  const [stripOffset, setStripOffset] = useState(0);
  const [stripAnimate, setStripAnimate] = useState(true);
  const [stripPaused, setStripPaused] = useState(false);
  const [sponsoredIdx, setSponsoredIdx] = useState(0);
  const [sponsoredAnimate, setSponsoredAnimate] = useState(true);
  const [sponsoredPaused, setSponsoredPaused] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liveNews, setLiveNews] = useState([]);
  const [liveAds, setLiveAds] = useState([]);
  const [adsLoaded, setAdsLoaded] = useState(false);

  useEffect(() => {
    fetchPublishedNews().then(setLiveNews);
    fetchActiveAdvertisements()
      .then(setLiveAds)
      .finally(() => setAdsLoaded(true));
  }, []);

  const mappedAds = liveAds.map((ad) => ({
    id: ad._id || ad.id,
    image: resolveNewsImage(
      ad.image || (Array.isArray(ad.images) ? ad.images[0] : ''),
      ''
    ),
    title: ad.title,
    link: ad.link || '#',
    isExternal: /^https?:\/\//i.test(ad.link || ''),
  }));
  const topStripStories = mappedAds;

  const visibleCount = Math.min(4, topStripStories.length);
  const canSlideStrip = topStripStories.length > visibleCount;

  useEffect(() => {
    if (stripPaused || !canSlideStrip) return undefined;
    const timer = setInterval(() => {
      setStripAnimate(true);
      setStripOffset((prev) => prev + 1);
    }, 3400);
    return () => clearInterval(timer);
  }, [stripPaused, canSlideStrip]);

  useEffect(() => {
    if (!canSlideStrip || stripOffset < topStripStories.length) return undefined;
    const resetTimer = setTimeout(() => {
      setStripAnimate(false);
      setStripOffset(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setStripAnimate(true));
      });
    }, 680);
    return () => clearTimeout(resetTimer);
  }, [stripOffset, topStripStories.length, canSlideStrip]);

  const handleRotateStrip = () => {
    if (!canSlideStrip) return;
    setStripAnimate(true);
    setStripOffset((prev) => prev + 1);
  };

  const trackItems = canSlideStrip
    ? [...topStripStories, ...topStripStories.slice(0, visibleCount)]
    : topStripStories;

  const heroSlides = liveNews
    .filter((n) => n.hotNews)
    .slice(0, 8)
    .map((item) => ({
      id: item._id || item.id,
      image: resolveNewsImage(item.image, home1),
      time: formatTimeAgo(item),
      title: item.title,
      author: item.author || 'RKN Odisha',
      avatar: resolveNewsImage(item.authorImage, home2),
      comments: Array.isArray(item.comments) ? item.comments.length : Number(item.views) || 0,
      link: getArticleLink(item),
    }));

  // Smoothly change hero image every 4 seconds
  useEffect(() => {
    if (sponsoredPaused || mappedAds.length <= 1) return undefined;
    const timer = setInterval(() => {
      setSponsoredAnimate(true);
      setSponsoredIdx((prev) => prev + 1);
    }, 3800);
    return () => clearInterval(timer);
  }, [sponsoredPaused, mappedAds.length]);

  useEffect(() => {
    if (mappedAds.length <= 1 || sponsoredIdx < mappedAds.length) return undefined;
    const resetTimer = setTimeout(() => {
      setSponsoredAnimate(false);
      setSponsoredIdx(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setSponsoredAnimate(true));
      });
    }, 620);
    return () => clearTimeout(resetTimer);
  }, [sponsoredIdx, mappedAds.length]);

  const sponsoredTrack = mappedAds.length > 1 ? [...mappedAds, mappedAds[0]] : mappedAds;

  useEffect(() => {
    if (isPaused || heroSlides.length <= 1) return undefined;

    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [isPaused, heroSlides.length]);

  useEffect(() => {
    if (activeSlideIndex >= heroSlides.length && heroSlides.length > 0) {
      setActiveSlideIndex(0);
    }
  }, [activeSlideIndex, heroSlides.length]);

  const handlePrevSlide = () => {
    if (heroSlides.length <= 1) return;
    setActiveSlideIndex((prev) =>
      prev === 0 ? heroSlides.length - 1 : prev - 1
    );
  };

  const handleNextSlide = () => {
    if (heroSlides.length <= 1) return;
    setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
  };

  return (
    <section className="HomeMain" aria-label="Featured Headlines">
      <div className="HomeMain-container">
        {/* ================= TOP ADVERTISEMENT STRIP (SMOOTH AUTO-SLIDE) ================= */}
        {topStripStories.length > 0 && (
          <div
            className="HomeMain-strip"
            onMouseEnter={() => setStripPaused(true)}
            onMouseLeave={() => setStripPaused(false)}
          >
            <div className="HomeMain-strip-viewport">
              <div
                className="HomeMain-strip-track"
                style={{
                  '--strip-cols': Math.max(1, visibleCount),
                  transform: `translate3d(calc(-${stripOffset} * ((100% + 18px) / var(--strip-cols))), 0, 0)`,
                  transition: stripAnimate
                    ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'none',
                }}
              >
                {trackItems.map((item, idx) => {
                  const cardContent = (
                    <>
                      <div className="HomeMain-strip-thumb">
                        {item.image && <img src={item.image} alt={item.title} />}
                      </div>
                      <div className="HomeMain-strip-body">
                        <span className="HomeMain-strip-badge">SPONSORED</span>
                        <h3 className="HomeMain-strip-title">{item.title}</h3>
                      </div>
                    </>
                  );

                  return item.isExternal ? (
                    <a
                      key={`${item.id}-${idx}`}
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="HomeMain-strip-card"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <Link
                      key={`${item.id}-${idx}`}
                      to={item.link}
                      className="HomeMain-strip-card"
                    >
                      {cardContent}
                    </Link>
                  );
                })}
              </div>
            </div>

            {canSlideStrip && (
              <button
                type="button"
                className="HomeMain-strip-next"
                onClick={handleRotateStrip}
                aria-label="Next advertisement"
              >
                <ChevronRightIcon />
              </button>
            )}
          </div>
        )}

        {/* ================= MAIN SPLIT: HERO SLIDER + SPONSORED RAIL ================= */}
        <div className="HomeMain-content-grid">
          {/* Left / Center Big Screen Auto-Changing Showcase */}
          <div
            className="HomeMain-hero"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="HomeMain-hero-stage">
              {heroSlides.length === 0 ? (
                <div
                  style={{
                    height: '100%',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#94a3b8',
                    fontSize: '14px',
                    background: '#181a1f',
                  }}
                >
                  No hot news marked yet.
                </div>
              ) : (
                heroSlides.map((slide, index) => {
                  const isActive = index === activeSlideIndex;
                  return (
                    <div
                      key={slide.id}
                      className={`HomeMain-slide ${isActive ? 'is-active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="HomeMain-slide-img"
                      />
                      <div className="HomeMain-slide-scrim" />

                      <div className="HomeMain-slide-overlay">
                        <span className="HomeMain-slide-time">{slide.time}</span>
                        <Link to={slide.link} className="HomeMain-slide-title-link">
                          <h2 className="HomeMain-slide-title">{slide.title}</h2>
                        </Link>

                        <div className="HomeMain-slide-meta">
                          <div className="HomeMain-slide-author">
                            <img
                              src={slide.avatar}
                              alt={slide.author}
                              className="HomeMain-slide-avatar"
                            />
                            <span>{slide.author}</span>
                          </div>

                          <span className="HomeMain-slide-comments">
                            <CommentIcon />
                            <span>{slide.comments}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Left & Right Carousel Arrows */}
              {heroSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    className="HomeMain-arrow HomeMain-arrow-prev"
                    onClick={handlePrevSlide}
                    aria-label="Previous hot news"
                  >
                    <ChevronLeftIcon />
                  </button>

                  <button
                    type="button"
                    className="HomeMain-arrow HomeMain-arrow-next"
                    onClick={handleNextSlide}
                    aria-label="Next hot news"
                  >
                    <ChevronRightIcon />
                  </button>

                  {/* Slide Progress Dots */}
                  <div className="HomeMain-dots" role="tablist" aria-label="Hot news slides">
                    {heroSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        className={`HomeMain-dot ${idx === activeSlideIndex ? 'is-active' : ''}`}
                        onClick={() => setActiveSlideIndex(idx)}
                        aria-label={`Show slide ${idx + 1}`}
                        aria-selected={idx === activeSlideIndex}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Sponsored Promo Column */}
          <aside
            className="HomeMain-sponsored"
            aria-label="Sponsored feature"
            onMouseEnter={() => setSponsoredPaused(true)}
            onMouseLeave={() => setSponsoredPaused(false)}
          >
            <span className="HomeMain-sponsored-tag">SPONSORED</span>

            {mappedAds.length > 0 ? (
              <div className="HomeMain-promo-card HomeMain-promo-card--fresh">
                <div className="HomeMain-promo-viewport">
                  <div
                    className="HomeMain-promo-track"
                    style={{
                      transform: `translate3d(-${sponsoredIdx * 100}%, 0, 0)`,
                      transition: sponsoredAnimate
                        ? 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
                        : 'none',
                    }}
                  >
                    {sponsoredTrack.map((ad, idx) => (
                      <div key={`${ad.id}-${idx}`} className="HomeMain-promo-slide">
                        <div className="HomeMain-promo-media">
                          {ad.image && (
                            <img
                              src={ad.image}
                              alt={ad.title}
                              className="HomeMain-promo-img"
                            />
                          )}
                        </div>

                        <div className="HomeMain-promo-body">
                          <h3 className="HomeMain-promo-title">{ad.title}</h3>
                          <a
                            href={ad.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="HomeMain-promo-btn"
                          >
                            <span>VISIT SPONSOR</span>
                            <ChevronRightIcon />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="HomeMain-promo-card HomeMain-promo-card--ads" style={{ justifyContent: 'center', color: '#94a3b8', fontSize: '13px' }}>
                {adsLoaded ? 'No active advertisements.' : 'Loading advertisements...'}
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
};

export default HomeMain;