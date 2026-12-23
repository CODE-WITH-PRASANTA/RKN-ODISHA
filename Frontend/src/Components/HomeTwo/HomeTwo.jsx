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
import './HomeTwo.css';

import home1 from '../../assets/newsletter.webp';
import home2 from '../../assets/post-1.webp';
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

const HomeTwo = () => {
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

  const politicsArticles = toListItems('Politics');
  const mediaArticles = toListItems('Media');
  const featuredItem = liveNews.find((n) => n.hotNews || n.featured) || liveNews[0] || null;
  const featuredCenterStory = featuredItem
    ? {
        id: featuredItem._id || featuredItem.id,
        image: resolveNewsImage(featuredItem.image, home1),
        time: formatTimeAgo(featuredItem),
        title: featuredItem.title,
        author: featuredItem.author || 'RKN Odisha',
        avatar: resolveNewsImage(featuredItem.authorImage, home3),
        comments: Number(featuredItem.views) || 0,
        link: getArticleLink(featuredItem),
      }
    : null;

  return (
    <section className="HomeTwo" aria-label="Politics and Media Highlights">
      <div className="HomeTwo-container">
        <div className="HomeTwo-grid">
          {/* ================= LEFT COLUMN: POLITICS ================= */}
          <div className="HomeTwo-column">
            <div className="HomeTwo-header">
              <Link to={getCategoryLink('Politics')} className="HomeTwo-heading-link">
                <h2 className="HomeTwo-heading">POLITICS</h2>
                <ChevronRightIcon />
              </Link>
            </div>

            <div className="HomeTwo-list">
              {politicsArticles.map((item) => (
                <Link key={item.id} to={item.link} className="HomeTwo-item">
                  <div className="HomeTwo-item-content">
                    <h3 className="HomeTwo-item-title">{item.title}</h3>
                    <span className="HomeTwo-item-time">{item.time}</span>
                  </div>
                  <div className="HomeTwo-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* ================= CENTER COLUMN: FLOWER-FRAME FEATURE ================= */}
          <div className="HomeTwo-center">
            {featuredCenterStory && (
            <Link to={featuredCenterStory.link} className="HomeTwo-feature-card">
              <div className="HomeTwo-flower-stage">
                {/* Blooming Flower Frame Petals & Ornate Frame */}
                <span className="HomeTwo-petal HomeTwo-petal-tl" aria-hidden="true" />
                <span className="HomeTwo-petal HomeTwo-petal-tr" aria-hidden="true" />
                <span className="HomeTwo-petal HomeTwo-petal-bl" aria-hidden="true" />
                <span className="HomeTwo-petal HomeTwo-petal-br" aria-hidden="true" />
                <span className="HomeTwo-flower-ring" aria-hidden="true" />

                <div className="HomeTwo-feature-media">
                  <img
                    src={featuredCenterStory.image}
                    alt={featuredCenterStory.title}
                    className="HomeTwo-feature-img"
                  />
                </div>

                <div className="HomeTwo-feature-scrim" />

                <div className="HomeTwo-feature-overlay">
                  <span className="HomeTwo-feature-time">{featuredCenterStory.time}</span>
                  <h3 className="HomeTwo-feature-title">{featuredCenterStory.title}</h3>

                  <div className="HomeTwo-feature-meta">
                    <div className="HomeTwo-feature-author">
                      <img
                        src={featuredCenterStory.avatar}
                        alt={featuredCenterStory.author}
                        className="HomeTwo-feature-avatar"
                      />
                      <span>{featuredCenterStory.author}</span>
                    </div>

                    <span className="HomeTwo-feature-comments">
                      <CommentIcon />
                      <span>{featuredCenterStory.comments}</span>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
            )}
          </div>

          {/* ================= RIGHT COLUMN: MEDIA ================= */}
          <div className="HomeTwo-column">
            <div className="HomeTwo-header">
              <Link to={getCategoryLink('Media')} className="HomeTwo-heading-link">
                <h2 className="HomeTwo-heading">MEDIA</h2>
                <ChevronRightIcon />
              </Link>
            </div>

            <div className="HomeTwo-list">
              {mediaArticles.map((item) => (
                <Link key={item.id} to={item.link} className="HomeTwo-item">
                  <div className="HomeTwo-item-content">
                    <h3 className="HomeTwo-item-title">{item.title}</h3>
                    <span className="HomeTwo-item-time">{item.time}</span>
                  </div>
                  <div className="HomeTwo-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeTwo;