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
import './HomeFive.css';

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

const HomeFive = () => {
  const [liveNews, setLiveNews] = useState([]);

  useEffect(() => {
    fetchPublishedNews().then(setLiveNews);
  }, []);

  const sectionConfigs = [
    { key: 'tech', title: 'TECH', category: 'Tech' },
    { key: 'business', title: 'BUSINESS', category: 'Business' },
    { key: 'arts', title: 'ARTS & ENTERTAINMENTS', category: 'Arts & Entertainments' },
  ];

  const sections = sectionConfigs.map((sec) => {
    const dbItems = filterNewsByCategory(liveNews, sec.category);
    const first = dbItems[0];
    const lead = first
      ? {
          id: first._id || first.id,
          image: resolveNewsImage(first.image, home1),
          time: formatTimeAgo(first),
          headline: first.title,
          author: first.author || 'RKN Odisha',
          avatar: resolveNewsImage(first.authorImage, home2),
          comments: Number(first.views) || 0,
          link: getArticleLink(first),
        }
      : null;
    const items = dbItems.slice(1, 4).map((item) => ({
      id: item._id || item.id,
      headline: item.title,
      time: formatTimeAgo(item),
      image: resolveNewsImage(item.image, home1),
      link: getArticleLink(item),
    }));
    return { ...sec, href: getCategoryLink(sec.category), lead, items };
  });

  return (
    <section className="HomeFive" aria-label="Tech, Business, and Arts & Entertainments">
      <div className="HomeFive-container">
        <div className="HomeFive-grid">
          {sections.map((section) => (
            <div key={section.key} className="HomeFive-column">
              <div className="HomeFive-header">
                <Link to={section.href} className="HomeFive-heading-link">
                  <h2 className="HomeFive-heading">{section.title}</h2>
                  <ChevronRightIcon />
                </Link>
              </div>

              {section.lead && (
              <Link to={section.lead.link} className="HomeFive-lead-card">
                <div className="HomeFive-lead-stage">
                  <img
                    src={section.lead.image}
                    alt={section.lead.headline}
                    className="HomeFive-lead-img"
                  />
                  <div className="HomeFive-lead-scrim" />

                  <div className="HomeFive-lead-overlay">
                    <span className="HomeFive-lead-time">{section.lead.time}</span>
                    <h3 className="HomeFive-lead-title">{section.lead.headline}</h3>

                    <div className="HomeFive-lead-meta">
                      <div className="HomeFive-lead-author">
                        <img
                          src={section.lead.avatar}
                          alt={section.lead.author}
                          className="HomeFive-lead-avatar"
                        />
                        <span>{section.lead.author}</span>
                      </div>

                      <span className="HomeFive-lead-comments">
                        <CommentIcon />
                        <span>{section.lead.comments}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
              )}

              <div className="HomeFive-list">
                {section.items.map((item) => (
                  <Link key={item.id} to={item.link} className="HomeFive-item">
                    <div className="HomeFive-item-content">
                      <h4 className="HomeFive-item-title">{item.headline}</h4>
                      <span className="HomeFive-item-time">{item.time}</span>
                    </div>

                    <div className="HomeFive-item-thumb">
                      <img src={item.image} alt={item.headline} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeFive;