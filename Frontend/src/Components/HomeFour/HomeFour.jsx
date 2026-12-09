import React from 'react';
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
  const worldArticles = [
    {
      id: 401,
      title: 'Tech Innovations Reshaping the Retail Landscape: AI Payments',
      time: '55min',
      image: home2,
      link: '#world-401',
    },
    {
      id: 402,
      title: 'The Art of Baking: From Classic Bread to Artisan Pastries',
      time: '9d',
      image: home3,
      link: '#world-402',
    },
    {
      id: 403,
      title: 'Hidden Gems: Underrated Travel Destinations Around the World',
      time: '23d',
      image: home1,
      link: '#world-403',
    },
    {
      id: 404,
      title: 'AI-Powered Financial Planning: How Algorithms Revolutionizing',
      time: '2mo',
      image: home2,
      link: '#world-404',
    },
  ];

  const opinionsArticles = [
    {
      id: 411,
      title: 'Business Agility the Digital Age: Leveraging AI and Automation',
      time: '7d',
      image: home3,
      link: '#opinions-411',
    },
    {
      id: 412,
      title: 'A Guide to The Rise of Gourmet Street Food: Trends and Top Picks',
      time: '6mo',
      image: home1,
      link: '#opinions-412',
    },
    {
      id: 413,
      title: 'Top Independent Contractors to Invest in Best of Startups',
      time: '1yr',
      image: home2,
      link: '#opinions-413',
    },
    {
      id: 414,
      title: 'The Future of Sustainable Living: Driving Eco-Friendly Lifestyles',
      time: '2mo',
      image: home3,
      link: '#opinions-414',
    },
  ];

  const featuredRightStory = {
    id: 420,
    image: home1,
    time: '1min',
    title: 'The Rise of AI-Powered Personal Assistants: How Th...',
    author: 'David Peterson',
    avatar: home2,
    comments: 2,
    link: '#featured-420',
  };

  return (
    <section className="HomeFour" aria-label="World and Opinions">
      <div className="HomeFour-container">
        <div className="HomeFour-grid">
          {/* ================= LEFT COLUMN: WORLD ================= */}
          <div className="HomeFour-column">
            <div className="HomeFour-header">
              <a href="#world" className="HomeFour-heading-link">
                <h2 className="HomeFour-heading">WORLD</h2>
                <ChevronRightIcon />
              </a>
            </div>

            <div className="HomeFour-list">
              {worldArticles.map((item) => (
                <a key={item.id} href={item.link} className="HomeFour-item">
                  <div className="HomeFour-item-content">
                    <h3 className="HomeFour-item-title">{item.title}</h3>
                    <span className="HomeFour-item-time">{item.time}</span>
                  </div>
                  <div className="HomeFour-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* ================= MIDDLE COLUMN: OPINIONS ================= */}
          <div className="HomeFour-column">
            <div className="HomeFour-header">
              <a href="#opinions" className="HomeFour-heading-link">
                <h2 className="HomeFour-heading">OPINIONS</h2>
                <ChevronRightIcon />
              </a>
            </div>

            <div className="HomeFour-list">
              {opinionsArticles.map((item) => (
                <a key={item.id} href={item.link} className="HomeFour-item">
                  <div className="HomeFour-item-content">
                    <h3 className="HomeFour-item-title">{item.title}</h3>
                    <span className="HomeFour-item-time">{item.time}</span>
                  </div>
                  <div className="HomeFour-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* ================= RIGHT COLUMN: NORMAL FEATURED IMAGE CARD ================= */}
          <div className="HomeFour-right">
            <a href={featuredRightStory.link} className="HomeFour-feature-card">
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
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeFour;