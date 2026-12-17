import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategoryLink, stripHtml } from '../../utils/newsStore';
import './ArticleDetail.css';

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

const ArrowLeftIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const ArticleDetail = ({ article = null, category = '' }) => {
  const navigate = useNavigate();
  const [scrollProgress, setScrollProgress] = useState(0);

  const displayCategory = article?.category || category || 'Strategy';
  const displayTitle =
    article?.title ||
    stripHtml(article?.metaTitle || '') ||
    'The Rise of Gourmet Street Food: Trends and Top Picks';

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

  return (
    <div className="ArticleDetail" aria-label="Article Header">
      {/* Live Reading Progress Bar */}
      <div className="ArticleDetail-progress-track" aria-hidden="true">
        <div
          className="ArticleDetail-progress-fill"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* ================= TOP BREADCRUMB STRIP ================= */}
      <div className="ArticleDetail-breadcrumb-bar">
        <div className="ArticleDetail-container ArticleDetail-breadcrumb-row">
          <nav className="ArticleDetail-breadcrumb" aria-label="Breadcrumb">
            <Link to="/" className="ArticleDetail-breadcrumb-link">
              Home
            </Link>
            <span className="ArticleDetail-breadcrumb-sep" aria-hidden="true">
              <ChevronRightSmallIcon />
            </span>
            <Link to={getCategoryLink(displayCategory)} className="ArticleDetail-breadcrumb-link">
              {displayCategory}
            </Link>
            <span className="ArticleDetail-breadcrumb-sep" aria-hidden="true">
              <ChevronRightSmallIcon />
            </span>
            <span className="ArticleDetail-breadcrumb-current">
              {displayTitle}
            </span>
          </nav>

          <button
            type="button"
            className="ArticleDetail-back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon />
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetail;
