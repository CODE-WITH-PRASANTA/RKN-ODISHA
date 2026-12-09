import React, { useState, useEffect } from 'react';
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
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const topStripStories = [
    {
      id: 101,
      image: home1,
      title: 'Hidden Gems: Underrated Travel Destinations Aroun...',
      link: '#story-101',
    },
    {
      id: 102,
      image: home2,
      title: 'Eco-Tourism: Traveling Responsibly and Sustainably',
      link: '#story-102',
    },
    {
      id: 103,
      image: home3,
      title: 'Solo Travel: Some Tips and Destinations for the...',
      link: '#story-103',
    },
    {
      id: 104,
      image: home1,
      title: 'AI-Powered Financial Planning: How Algorithms...',
      link: '#story-104',
    },
    {
      id: 105,
      image: home2,
      title: 'Odisha Cultural Heritage: Coastal Trails & Temples',
      link: '#story-105',
    },
  ];

  const heroSlides = [
    {
      id: 1,
      image: home1,
      time: '9mo',
      title: 'Gaming in the Age of AI: Strategies for Startups',
      author: 'Peter Sawyer',
      avatar: home2,
      comments: 19,
      link: '#hero-1',
    },
    {
      id: 2,
      image: home2,
      time: '2h',
      title: 'Smart Infrastructure & Digital Innovation Across Odisha',
      author: 'RKN Desk',
      avatar: home3,
      comments: 34,
      link: '#hero-2',
    },
    {
      id: 3,
      image: home3,
      time: '5h',
      title: 'Sustainable Living & Clean Energy Trends Shaping 2026',
      author: 'Editorial Board',
      avatar: home1,
      comments: 27,
      link: '#hero-3',
    },
  ];

  // Smoothly change hero image every 4 seconds
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [isPaused, heroSlides.length]);

  const handlePrevSlide = () => {
    setActiveSlideIndex((prev) =>
      prev === 0 ? heroSlides.length - 1 : prev - 1
    );
  };

  const handleNextSlide = () => {
    setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
  };

  const handleRotateStrip = () => {
    setStripOffset((prev) => (prev + 1) % topStripStories.length);
  };

  const visibleStripItems = [0, 1, 2, 3].map(
    (idx) => topStripStories[(stripOffset + idx) % topStripStories.length]
  );

  return (
    <section className="HomeMain" aria-label="Featured Headlines">
      <div className="HomeMain-container">
        {/* ================= TOP 4-STORY STRIP (TALLER PREMIUM CARDS) ================= */}
        <div className="HomeMain-strip">
          <div className="HomeMain-strip-grid">
            {visibleStripItems.map((item) => (
              <a
                key={`${item.id}-${stripOffset}`}
                href={item.link}
                className="HomeMain-strip-card"
              >
                <div className="HomeMain-strip-thumb">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="HomeMain-strip-body">
                  <h3 className="HomeMain-strip-title">{item.title}</h3>
                </div>
              </a>
            ))}
          </div>

          <button
            type="button"
            className="HomeMain-strip-next"
            onClick={handleRotateStrip}
            aria-label="Next top stories"
          >
            <ChevronRightIcon />
          </button>
        </div>

        {/* ================= MAIN SPLIT: HERO SLIDER + SPONSORED RAIL ================= */}
        <div className="HomeMain-content-grid">
          {/* Left / Center Big Screen Auto-Changing Showcase */}
          <div
            className="HomeMain-hero"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="HomeMain-hero-stage">
              {heroSlides.map((slide, index) => {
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
                      <a href={slide.link} className="HomeMain-slide-title-link">
                        <h2 className="HomeMain-slide-title">{slide.title}</h2>
                      </a>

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
              })}

              {/* Left & Right Carousel Arrows */}
              <button
                type="button"
                className="HomeMain-arrow HomeMain-arrow-prev"
                onClick={handlePrevSlide}
                aria-label="Previous featured story"
              >
                <ChevronLeftIcon />
              </button>

              <button
                type="button"
                className="HomeMain-arrow HomeMain-arrow-next"
                onClick={handleNextSlide}
                aria-label="Next featured story"
              >
                <ChevronRightIcon />
              </button>

              {/* Slide Progress Dots */}
              <div className="HomeMain-dots" role="tablist" aria-label="Featured slides">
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
            </div>
          </div>

          {/* Right Sponsored Promo Column */}
          <aside className="HomeMain-sponsored" aria-label="Sponsored feature">
            <span className="HomeMain-sponsored-tag">SPONSORED</span>

            <div className="HomeMain-promo-card">
              <div className="HomeMain-promo-badge">RKN ODISHA EDITION</div>
              <h3 className="HomeMain-promo-brand">RKN NEWS</h3>
              <p className="HomeMain-promo-sub">
                Multi-Layout News &amp; Editorial Digital Portal
              </p>

              <a href="#subscribe" className="HomeMain-promo-btn">
                EXPLORE EDITION
              </a>
              <span className="HomeMain-promo-caption">DAILY DIGITAL BRIEFING</span>

              <div className="HomeMain-promo-preview">
                <img
                  src={home1}
                  alt="RKN Odisha Editorial Preview"
                  className="HomeMain-promo-img"
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default HomeMain;