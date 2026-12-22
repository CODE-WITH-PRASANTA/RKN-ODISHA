import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchPublishedNews,
  filterNewsByCategory,
  formatTimeAgo,
  getArticleLink,
  getCategoryLink,
  resolveNewsImage,
} from '../../utils/newsStore';
import './HomeFour.css';

import home1 from '../../assets/post-1.webp';
import home2 from '../../assets/post-2.webp';
import home3 from '../../assets/post-3.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const ChevronRightIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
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

const HomeFour = () => {
  const [liveNews, setLiveNews] = useState([]);

  useEffect(() => {
    fetchPublishedNews().then(setLiveNews);
  }, []);

  const toListItems = (cat) =>
    filterNewsByCategory(liveNews, cat)
      .slice(0, 4)
      .map((item) => ({
        id: item._id || item.id,
        title: item.title,
        time: formatTimeAgo(item),
        image: resolveNewsImage(item.image, home1),
        link: getArticleLink(item),
      }));

  const worldArticles = toListItems('World');
  const opinionsArticles = toListItems('Opinions');
  const featuredCandidates = liveNews.filter((n) => n.hotNews || n.featured);
  const featuredSource = featuredCandidates[1] || featuredCandidates[0] || liveNews[1] || liveNews[0] || null;
  const featuredRightStory = featuredSource
    ? {
        id: featuredSource._id || featuredSource.id,
        image: resolveNewsImage(featuredSource.image, home1),
        time: formatTimeAgo(featuredSource),
        title: featuredSource.title,
        author: featuredSource.author || 'RKN Odisha',
        avatar: resolveNewsImage(featuredSource.authorImage, home2),
        comments: Number(featuredSource.views) || 0,
        link: getArticleLink(featuredSource),
      }
    : null;

  return (
    <section className="HomeFour" aria-label="World and Opinions">
      <div className="HomeFour-container">
        <div className="HomeFour-grid">
          {/* ================= LEFT COLUMN: WORLD ================= */}
          <div className="HomeFour-column">
            <div className="HomeFour-header">
              <Link to={getCategoryLink('World')} className="HomeFour-heading-link">
                <h2 className="HomeFour-heading">WORLD</h2>
                <ChevronRightIcon />
              </Link>
            </div>

            <div className="HomeFour-list">
              {worldArticles.map((item) => (
                <Link key={item.id} to={item.link} className="HomeFour-item">
                  <div className="HomeFour-item-content">
                    <h3 className="HomeFour-item-title">{item.title}</h3>
                    <span className="HomeFour-item-time">{item.time}</span>
                  </div>
                  <div className="HomeFour-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* ================= MIDDLE COLUMN: OPINIONS ================= */}
          <div className="HomeFour-column">
            <div className="HomeFour-header">
              <Link to={getCategoryLink('Opinions')} className="HomeFour-heading-link">
                <h2 className="HomeFour-heading">OPINIONS</h2>
                <ChevronRightIcon />
              </Link>
            </div>

            <div className="HomeFour-list">
              {opinionsArticles.map((item) => (
                <Link key={item.id} to={item.link} className="HomeFour-item">
                  <div className="HomeFour-item-content">
                    <h3 className="HomeFour-item-title">{item.title}</h3>
                    <span className="HomeFour-item-time">{item.time}</span>
                  </div>
                  <div className="HomeFour-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* ================= RIGHT COLUMN: NORMAL FEATURED IMAGE CARD ================= */}
          <div className="HomeFour-right">
            {featuredRightStory && (
            <Link to={featuredRightStory.link} className="HomeFour-feature-card">
              <div className="HomeFour-feature-stage">
                <img
                  src={featuredRightStory.image}
                  alt={featuredRightStory.title}
                  className="HomeFour-feature-img"
                />

                <div className="HomeFour-feature-scrim" />

                <div className="HomeFour-feature-overlay">
                  <span className="HomeFour-feature-time">
                    {featuredRightStory.time}
                  </span>
                  <h3 className="HomeFour-feature-title">
                    {featuredRightStory.title}
                  </h3>

                  <div className="HomeFour-feature-meta">
                    <div className="HomeFour-feature-author">
                      <img
                        src={featuredRightStory.avatar}
                        alt={featuredRightStory.author}
                        className="HomeFour-feature-avatar"
                      />
                      <span>{featuredRightStory.author}</span>
                    </div>

                    <span className="HomeFour-feature-comments">
                      <CommentIcon />
                      <span>{featuredRightStory.comments}</span>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeFour;