import React from 'react';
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
  const politicsArticles = [
    {
      id: 201,
      title: 'The Future of Sustainable Living: Driving Eco-Friendly Lifestyles',
      time: '12h',
      image: home2,
      link: '#politics-201',
    },
    {
      id: 202,
      title: 'Eco-Tourism: Traveling Responsibly and Sustainably',
      time: '29d',
      image: home3,
      link: '#politics-202',
    },
    {
      id: 203,
      title: 'Tech Tools for your Time Management: Enhancing Productivity',
      time: '3mo',
      image: home1,
      link: '#politics-203',
    },
    {
      id: 204,
      title: 'Potential of Immersive Technologies help your Business Grow',
      time: '1yr',
      image: home2,
      link: '#politics-204',
    },
  ];

  const featuredCenterStory = {
    id: 210,
    image: home1,
    time: '2h',
    title: 'The Importance of Sleep: Tips for Better Rest and...',
    author: 'Sarah Eddrissi',
    avatar: home3,
    comments: 0,
    link: '#featured-210',
  };

  const mediaArticles = [
    {
      id: 221,
      title: 'Solo Travel: Some Tips and Destinations for the Adventurous...',
      time: '2mo',
      image: home3,
      link: '#media-221',
    },
    {
      id: 222,
      title: 'Gaming in the Age of AI: Strategies for Startups',
      time: '9mo',
      image: home1,
      link: '#media-222',
    },
    {
      id: 223,
      title: 'Virtual Reality and Mental Health: Exploring the Therapeutic',
      time: '7mo',
      image: home2,
      link: '#media-223',
    },
    {
      id: 224,
      title: 'Smart Homes, Smarter Living: Exploring IoT and AI',
      time: '23d',
      image: home1,
      link: '#media-224',
    },
  ];

  return (
    <section className="HomeTwo" aria-label="Politics and Media Highlights">
      <div className="HomeTwo-container">
        <div className="HomeTwo-grid">
          {/* ================= LEFT COLUMN: POLITICS ================= */}
          <div className="HomeTwo-column">
            <div className="HomeTwo-header">
              <a href="#politics" className="HomeTwo-heading-link">
                <h2 className="HomeTwo-heading">POLTICS</h2>
                <ChevronRightIcon />
              </a>
            </div>

            <div className="HomeTwo-list">
              {politicsArticles.map((item) => (
                <a key={item.id} href={item.link} className="HomeTwo-item">
                  <div className="HomeTwo-item-content">
                    <h3 className="HomeTwo-item-title">{item.title}</h3>
                    <span className="HomeTwo-item-time">{item.time}</span>
                  </div>
                  <div className="HomeTwo-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* ================= CENTER COLUMN: FLOWER-FRAME FEATURE ================= */}
          <div className="HomeTwo-center">
            <a href={featuredCenterStory.link} className="HomeTwo-feature-card">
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
            </a>
          </div>

          {/* ================= RIGHT COLUMN: MEDIA ================= */}
          <div className="HomeTwo-column">
            <div className="HomeTwo-header">
              <a href="#media" className="HomeTwo-heading-link">
                <h2 className="HomeTwo-heading">MEDIA</h2>
                <ChevronRightIcon />
              </a>
            </div>

            <div className="HomeTwo-list">
              {mediaArticles.map((item) => (
                <a key={item.id} href={item.link} className="HomeTwo-item">
                  <div className="HomeTwo-item-content">
                    <h3 className="HomeTwo-item-title">{item.title}</h3>
                    <span className="HomeTwo-item-time">{item.time}</span>
                  </div>
                  <div className="HomeTwo-item-thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeTwo;