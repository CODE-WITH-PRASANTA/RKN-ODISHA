import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchPublishedNews,
  formatTimeAgo,
  getArticleLink,
  resolveNewsImage,
} from '../../utils/newsStore';
import './HomeThree.css';

import home1 from '../../assets/newsletter.webp';
import home2 from '../../assets/post-3.webp';
import home3 from '../../assets/post-full.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const ChevronRightIcon = () => (
  <svg
    width="16"
    height="16"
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
    width="12"
    height="12"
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

const HomeThree = () => {
  const [slideOffset, setSlideOffset] = useState(0);
  const [liveNews, setLiveNews] = useState([]);

  useEffect(() => {
    fetchPublishedNews().then(setLiveNews);
  }, []);

  const hotStories = liveNews
    .filter((n) => n.hotNews)
    .map((item) => ({
      id: item._id || item.id,
      image: resolveNewsImage(item.image, home1),
      title: item.title,
      time: formatTimeAgo(item),
      comments: Array.isArray(item.comments) ? item.comments.length : Number(item.views) || 0,
      link: getArticleLink(item),
    }));

  if (hotStories.length === 0) {
    return null;
  }

  const handleNextStories = () => {
    setSlideOffset((prev) => (prev + 1) % hotStories.length);
  };

  const visibleCount = Math.min(5, hotStories.length);
  const visibleStories = Array.from({ length: visibleCount }, (_, idx) =>
    hotStories[(slideOffset + idx) % hotStories.length]
  );

  return (
    <section className="HomeThree" aria-label="Hot Now Stories">
      <div className="HomeThree-container">
        <div className="HomeThree-header">
          <h2 className="HomeThree-heading">HOT NOW</h2>
        </div>

        <div className="HomeThree-carousel">
          <div className="HomeThree-grid">
            {visibleStories.map((story) => (
              <Link
                key={`${story.id}-${slideOffset}`}
                to={story.link}
                className="HomeThree-card"
              >
                <div className="HomeThree-thumb">
                  <img
                    src={story.image}
                    alt={story.title}
                    className="HomeThree-img"
                  />
                </div>

                <h3 className="HomeThree-title">{story.title}</h3>

                <div className="HomeThree-meta">
                  <span className="HomeThree-time">{story.time}</span>
                  <span className="HomeThree-dot" aria-hidden="true">•</span>
                  <span className="HomeThree-comments">
                    <CommentIcon />
                    <span>{story.comments}</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {hotStories.length > 5 && (
            <button
              type="button"
              className="HomeThree-next-btn"
              onClick={handleNextStories}
              aria-label="Next Hot Now stories"
            >
              <ChevronRightIcon />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default HomeThree;