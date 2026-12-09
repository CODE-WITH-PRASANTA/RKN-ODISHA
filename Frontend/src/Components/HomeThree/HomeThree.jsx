import React, { useState } from 'react';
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

  const hotStories = [
    {
      id: 301,
      image: home1,
      title: 'Hidden Gems: Underrated Travel Destinations Around...',
      time: '23d',
      comments: 15,
      link: '#hot-301',
    },
    {
      id: 302,
      image: home2,
      title: 'Eco-Tourism: Traveling Responsibly and Sustainably',
      time: '29d',
      comments: 20,
      link: '#hot-302',
    },
    {
      id: 303,
      image: home3,
      title: 'Solo Travel: Some Tips and Destinations for the...',
      time: '2mo',
      comments: 5,
      link: '#hot-303',
    },
    {
      id: 304,
      image: home1,
      title: 'AI-Powered Financial Planning: How Algorithms...',
      time: '2mo',
      comments: 2,
      link: '#hot-304',
    },
    {
      id: 305,
      image: home2,
      title: 'Tech Tools for your Time Management: Enhancing...',
      time: '3mo',
      comments: 19,
      link: '#hot-305',
    },
    {
      id: 306,
      image: home3,
      title: 'Smart Odisha: Digital Public Services & Rural Connectivity',
      time: '4d',
      comments: 11,
      link: '#hot-306',
    },
    {
      id: 307,
      image: home1,
      title: 'Sustainable Living: Practical Steps for Modern Homes',
      time: '1w',
      comments: 8,
      link: '#hot-307',
    },
  ];

  const handleNextStories = () => {
    setSlideOffset((prev) => (prev + 1) % hotStories.length);
  };

  const visibleStories = [0, 1, 2, 3, 4].map(
    (idx) => hotStories[(slideOffset + idx) % hotStories.length]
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
              <a
                key={`${story.id}-${slideOffset}`}
                href={story.link}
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
              </a>
            ))}
          </div>

          <button
            type="button"
            className="HomeThree-next-btn"
            onClick={handleNextStories}
            aria-label="Next Hot Now stories"
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>
    </section>
  );
};

export default HomeThree;