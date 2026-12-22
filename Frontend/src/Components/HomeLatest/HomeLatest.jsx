import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchActiveAdvertisements,
  fetchPublishedNews,
  formatTimeAgo,
  getArticleLink,
  resolveNewsImage,
  stripHtml,
} from '../../utils/newsStore';
import './HomeLatest.css';

import latest1 from '../../assets/post-1.webp';
import latest2 from '../../assets/newsletter.webp';
import latest3 from '../../assets/post-1.webp';
import latest4 from '../../assets/post-2.webp';
import latest5 from '../../assets/post-3.webp';
import latest6 from '../../assets/post-full.webp';
import latest7 from '../../assets/newsletter.webp';
import latest8 from '../../assets/post-3.webp';
import latest9 from '../../assets/post-2.webp';
import latest10 from '../../assets/post-full.webp';
import latest11 from '../../assets/post-1.webp';
import latest12 from '../../assets/post-2.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const CommentIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="HomeLatest-btn-arrow"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const XSocialIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YoutubeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const HomeLatest = () => {
  const [visibleCount, setVisibleCount] = useState(12);
  const [followEmail, setFollowEmail] = useState('');
  const [followStatus, setFollowStatus] = useState('');
  const [railOffset, setRailOffset] = useState(0);
  const [liveNews, setLiveNews] = useState([]);
  const [liveAds, setLiveAds] = useState([]);
  const [adsLoaded, setAdsLoaded] = useState(false);
  const [adIdx, setAdIdx] = useState(0);
  const [adAnimate, setAdAnimate] = useState(true);
  const [adPaused, setAdPaused] = useState(false);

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
  }));

  useEffect(() => {
    if (adPaused || mappedAds.length <= 1) return undefined;
    const timer = setInterval(() => {
      setAdAnimate(true);
      setAdIdx((prev) => prev + 1);
    }, 3800);
    return () => clearInterval(timer);
  }, [adPaused, mappedAds.length]);

  useEffect(() => {
    if (mappedAds.length <= 1 || adIdx < mappedAds.length) return undefined;
    const resetTimer = setTimeout(() => {
      setAdAnimate(false);
      setAdIdx(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAdAnimate(true));
      });
    }, 620);
    return () => clearTimeout(resetTimer);
  }, [adIdx, mappedAds.length]);

  const adTrack = mappedAds.length > 1 ? [...mappedAds, mappedAds[0]] : mappedAds;

  const gridRef = useRef(null);
  const feedColRef = useRef(null);
  const stickyInnerRef = useRef(null);

  const latestNews = liveNews.map((item) => {
    const plain = stripHtml(item.content);
    const excerpt = plain.length > 155 ? `${plain.slice(0, 155).trim()}...` : plain || item.metaDescription || '';
    return {
      id: item._id || item.id,
      image: resolveNewsImage(item.image, latest1),
      title: item.title,
      excerpt,
      link: getArticleLink(item),
    };
  });

  const popularNowList = [...liveNews]
    .sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0))
    .slice(0, 4)
    .map((item, i) => ({
      id: item._id || item.id,
      rank: i + 1,
      title: item.title,
      time: formatTimeAgo(item),
      comments: Number(item.views) || 0,
      link: getArticleLink(item),
    }));

  useEffect(() => {
    let rafId = null;

    const syncSidebarPosition = () => {
      rafId = null;

      if (window.innerWidth <= 960) {
        setRailOffset(0);
        return;
      }

      const gridEl = gridRef.current;
      const feedEl = feedColRef.current;
      const stickyEl = stickyInnerRef.current;

      if (!gridEl || !feedEl || !stickyEl) return;

      const gridRect = gridEl.getBoundingClientRect();
      const feedHeight = feedEl.offsetHeight;
      const stickyHeight = stickyEl.offsetHeight;

      // Account for sticky navbar height so right rail sits cleanly below header
      const navbarEl = document.querySelector('.Navbar');
      const stickyTopOffset = (navbarEl ? navbarEl.offsetHeight : 86) + 20;

      // Maximum travel distance so bottom of right rail matches bottom of left feed
      const maxTravel = Math.max(0, feedHeight - stickyHeight);

      if (maxTravel <= 0) {
        setRailOffset(0);
        return;
      }

      const currentScrollTravel = stickyTopOffset - gridRect.top;
      const clampedOffset = Math.min(
        Math.max(0, currentScrollTravel),
        maxTravel
      );

      setRailOffset(clampedOffset);
    };

    const handleScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncSidebarPosition);
      }
    };

    syncSidebarPosition();
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [visibleCount]);

  const handleLoadMore = () => {
    setVisibleCount((prev) =>
      prev < latestNews.length ? Math.min(prev + 4, latestNews.length) : 8
    );
  };

  const handleFollowSubmit = (e) => {
    e.preventDefault();
    if (!followEmail.trim()) return;
    setFollowStatus('Subscribed to RKN Odisha updates!');
    setFollowEmail('');
    setTimeout(() => setFollowStatus(''), 3500);
  };

  const displayedArticles = latestNews.slice(0, visibleCount);
  const hasMorePosts = visibleCount < latestNews.length;

  return (
    <section className="HomeLatest" aria-label="Latest News Feed">
      <div className="HomeLatest-container">
        <div className="HomeLatest-grid" ref={gridRef}>
          {/* ================= LEFT COLUMN: 12 LATEST NEWS ================= */}
          <div className="HomeLatest-feed-col" ref={feedColRef}>
            <div className="HomeLatest-header">
              <h2 className="HomeLatest-heading">LATEST</h2>
            </div>

            <div className="HomeLatest-list">
              {displayedArticles.map((article) => (
                <article key={article.id} className="HomeLatest-article">
                  <Link to={article.link} className="HomeLatest-thumb-link">
                    <div className="HomeLatest-thumb">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="HomeLatest-img"
                      />
                    </div>
                  </Link>

                  <div className="HomeLatest-body">
                    <Link to={article.link} className="HomeLatest-title-link">
                      <h3 className="HomeLatest-title">{article.title}</h3>
                    </Link>
                    <p className="HomeLatest-excerpt">{article.excerpt}</p>
                    <Link to={article.link} className="HomeLatest-readmore">
                      READ MORE
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="HomeLatest-loadmore-wrap">
              <button
                type="button"
                className="HomeLatest-loadmore-btn"
                onClick={handleLoadMore}
              >
                <span>{hasMorePosts ? 'Load more posts' : 'Show fewer posts'}</span>
                <ChevronRightIcon />
              </button>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: MATCHED STICKY RAIL ================= */}
          <aside className="HomeLatest-sidebar" aria-label="Sponsored and Popular News">
            <div
              className="HomeLatest-sticky-inner"
              ref={stickyInnerRef}
              style={{
                transform: `translate3d(0, ${railOffset}px, 0)`,
              }}
            >
              {/* 1. Sponsored Promo Box */}
              <div
                className="HomeLatest-sponsor-box"
                onMouseEnter={() => setAdPaused(true)}
                onMouseLeave={() => setAdPaused(false)}
              >
                <span className="HomeLatest-sponsor-label">SPONSORED</span>

                {mappedAds.length > 0 ? (
                  <div className="HomeLatest-promo-card HomeLatest-promo-card--fresh">
                    <div className="HomeLatest-promo-viewport">
                      <div
                        className="HomeLatest-promo-track"
                        style={{
                          transform: `translate3d(-${adIdx * 100}%, 0, 0)`,
                          transition: adAnimate
                            ? 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
                            : 'none',
                        }}
                      >
                        {adTrack.map((ad, idx) => (
                          <div key={`${ad.id}-${idx}`} className="HomeLatest-promo-slide">
                            <div className="HomeLatest-promo-media">
                              {ad.image && (
                                <img
                                  src={ad.image}
                                  alt={ad.title}
                                  className="HomeLatest-promo-img"
                                />
                              )}
                            </div>
                            <div className="HomeLatest-promo-body">
                              <h3 className="HomeLatest-promo-adTitle">{ad.title}</h3>
                              <a
                                href={ad.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="HomeLatest-promo-btn"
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
                  <div
                    className="HomeLatest-promo-card HomeLatest-promo-card--fresh"
                    style={{ padding: '24px 16px', color: '#64748b', fontSize: '13px', textAlign: 'center' }}
                  >
                    {adsLoaded ? 'No active advertisements.' : 'Loading advertisements...'}
                  </div>
                )}
              </div>

              {/* 2. Popular Now Ranked List */}
              <div className="HomeLatest-popular-box">
                <h3 className="HomeLatest-popular-heading">POPULAR NOW</h3>

                <div className="HomeLatest-popular-list">
                  {popularNowList.map((pop) => (
                    <Link
                      key={pop.id}
                      to={pop.link}
                      className="HomeLatest-popular-item"
                    >
                      <span className="HomeLatest-popular-rank">{pop.rank}</span>

                      <div className="HomeLatest-popular-content">
                        <h4 className="HomeLatest-popular-title">{pop.title}</h4>
                        <div className="HomeLatest-popular-meta">
                          <span>{pop.time}</span>
                          <span className="HomeLatest-popular-comments">
                            <CommentIcon />
                            <span>{pop.comments}</span>
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* 3. Follow & Newsletter Box */}
              <div className="HomeLatest-follow-box">
                <h3 className="HomeLatest-follow-heading">FOLLOW @RKN ODISHA</h3>

                <form className="HomeLatest-follow-form" onSubmit={handleFollowSubmit}>
                  <input
                    type="email"
                    placeholder="Your email"
                    value={followEmail}
                    onChange={(e) => setFollowEmail(e.target.value)}
                    className="HomeLatest-follow-input"
                    required
                  />
                  <button type="submit" className="HomeLatest-follow-btn">
                    Sign up
                  </button>
                </form>

                {followStatus && (
                  <p className="HomeLatest-follow-status">{followStatus}</p>
                )}

                <div className="HomeLatest-socials">
                  <a
                    href="#facebook"
                    aria-label="Facebook"
                    className="HomeLatest-social-circle"
                  >
                    <FacebookIcon />
                  </a>
                  <a
                    href="#x"
                    aria-label="X"
                    className="HomeLatest-social-circle"
                  >
                    <XSocialIcon />
                  </a>
                  <a
                    href="#instagram"
                    aria-label="Instagram"
                    className="HomeLatest-social-circle"
                  >
                    <InstagramIcon />
                  </a>
                  <a
                    href="#youtube"
                    aria-label="YouTube"
                    className="HomeLatest-social-circle"
                  >
                    <YoutubeIcon />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default HomeLatest;