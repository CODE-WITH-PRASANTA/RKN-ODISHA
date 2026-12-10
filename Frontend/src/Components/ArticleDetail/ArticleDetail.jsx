import React, { useState, useEffect } from 'react';
import './ArticleDetail.css';

import featureImg from '../../assets/newsletter.webp';
import post1 from '../../assets/post-1.webp';
import post2 from '../../assets/post-2.webp';
import post3 from '../../assets/post-3.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const ChevronRightSmallIcon = () => (
  <svg
    width="12"
    height="12"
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

const ClockIcon = () => (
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
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const CalendarIcon = () => (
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
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const XSocialIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const PinterestIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
  </svg>
);

const MailIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LinkIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const ArrowUpRightIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

const ArticleDetail = () => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      if (docHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        setScrollProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const tagsList = [
    { label: 'Food', href: '#tag-food' },
    { label: 'Life Style', href: '#tag-lifestyle' },
    { label: 'Tech', href: '#tag-tech' },
    { label: 'Travel', href: '#tag-travel' },
  ];

  const relatedStories = [
    {
      id: 1,
      category: 'Culinary',
      title: 'Coastal Spice Routes & Modern Odisha Kitchens',
      readTime: '4 Min Read',
      image: post1,
    },
    {
      id: 2,
      category: 'Culture',
      title: 'How Weekend Night Markets Are Reshaping City Hangouts',
      readTime: '6 Min Read',
      image: post2,
    },
    {
      id: 3,
      category: 'Lifestyle',
      title: 'Artisanal Coffee & Slow Mornings Across Bhubaneswar',
      readTime: '5 Min Read',
      image: post3,
    },
  ];

  const handleTagClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyLink = (e) => {
    e.preventDefault();
    if (navigator.clipboard && window.location.href) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const renderShareButtons = () => (
    <div className="ArticleDetail-share-row" aria-label="Share this article">
      <a
        href="#share-facebook"
        className="ArticleDetail-share-btn"
        aria-label="Share on Facebook"
      >
        <FacebookIcon />
      </a>
      <a
        href="#share-x"
        className="ArticleDetail-share-btn"
        aria-label="Share on X"
      >
        <XSocialIcon />
      </a>
      <a
        href="#share-linkedin"
        className="ArticleDetail-share-btn"
        aria-label="Share on LinkedIn"
      >
        <LinkedInIcon />
      </a>
      <a
        href="#share-pinterest"
        className="ArticleDetail-share-btn"
        aria-label="Share on Pinterest"
      >
        <PinterestIcon />
      </a>
      <a
        href="mailto:desk@rknodisha.com"
        className="ArticleDetail-share-btn"
        aria-label="Share via Email"
      >
        <MailIcon />
      </a>
      <button
        type="button"
        onClick={handleCopyLink}
        className={`ArticleDetail-share-btn ${copiedLink ? 'is-copied' : ''}`}
        aria-label="Copy article link"
        title={copiedLink ? 'Link copied!' : 'Copy link'}
      >
        <LinkIcon />
      </button>
      {copiedLink && <span className="ArticleDetail-copied-pill">Copied!</span>}
    </div>
  );

  return (
    <article className="ArticleDetail" aria-label="Article Details">
      {/* Live Reading Progress Bar */}
      <div className="ArticleDetail-progress-track" aria-hidden="true">
        <div
          className="ArticleDetail-progress-fill"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* ================= TOP BREADCRUMB STRIP ================= */}
      <div className="ArticleDetail-breadcrumb-bar">
        <div className="ArticleDetail-container">
          <nav className="ArticleDetail-breadcrumb" aria-label="Breadcrumb">
            <a href="/" className="ArticleDetail-breadcrumb-link">
              Home
            </a>
            <span className="ArticleDetail-breadcrumb-sep" aria-hidden="true">
              <ChevronRightSmallIcon />
            </span>
            <a href="#blog" className="ArticleDetail-breadcrumb-link">
              Blog
            </a>
            <span className="ArticleDetail-breadcrumb-sep" aria-hidden="true">
              <ChevronRightSmallIcon />
            </span>
            <a href="#strategy" className="ArticleDetail-breadcrumb-link">
              Strategy
            </a>
            <span className="ArticleDetail-breadcrumb-sep" aria-hidden="true">
              <ChevronRightSmallIcon />
            </span>
            <span className="ArticleDetail-breadcrumb-current">
              The Rise of Gourmet Street Food
            </span>
          </nav>
        </div>
      </div>

      {/* ================= FULL-WIDTH SPLIT HERO SECTION ================= */}
      <section className="ArticleDetail-split-hero">
        <div className="ArticleDetail-container">
          <div className="ArticleDetail-hero-grid">
            {/* LEFT SIDE: Prominent Feature Image */}
            <div className="ArticleDetail-hero-media">
              <figure className="ArticleDetail-hero-figure">
                <img
                  src={featureImg}
                  alt="The Rise of Gourmet Street Food: Trends and Top Picks"
                  className="ArticleDetail-hero-img"
                />
                <span className="ArticleDetail-hero-badge">Featured Story</span>
              </figure>
            </div>

            {/* RIGHT SIDE: Editorial Headline, Excerpt, Author & Share */}
            <div className="ArticleDetail-hero-content">
              <div className="ArticleDetail-kicker-row">
                <span className="ArticleDetail-category-pill">Strategy &amp; Food</span>
                <span className="ArticleDetail-meta-item">
                  <CalendarIcon /> December 10, 2026
                </span>
                <span className="ArticleDetail-meta-item">
                  <ClockIcon /> 5 Min Read
                </span>
              </div>

              <h1 className="ArticleDetail-title">
                The Rise of Gourmet Street Food: Trends and Top Picks
              </h1>

              <p className="ArticleDetail-lead">
                How independent culinary creators are transforming everyday
                neighborhood stalls into vibrant destinations for regional craft,
                authentic flavors, and modern presentation.
              </p>

              {/* Author & Share Footer inside Hero Right Column */}
              <div className="ArticleDetail-hero-author-bar">
                <div className="ArticleDetail-author-info">
                  <div className="ArticleDetail-author-avatar" aria-hidden="true">
                    RK
                  </div>
                  <div>
                    <p className="ArticleDetail-author-name">RKN Odisha Desk</p>
                    <p className="ArticleDetail-author-role">
                      Editorial &amp; Culture Team
                    </p>
                  </div>
                </div>

                {renderShareButtons()}
              </div>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
};

export default ArticleDetail;