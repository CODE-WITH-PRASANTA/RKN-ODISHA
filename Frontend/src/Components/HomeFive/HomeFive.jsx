import React from 'react';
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
  const sections = [
    {
      key: 'tech',
      title: 'TECH',
      href: '#tech',
      lead: {
        id: 501,
        image: home1,
        time: '1min',
        headline: 'The Rise of AI-Powered Personal Assistants: How They Manage',
        author: 'David Peterson',
        avatar: home2,
        comments: 2,
        link: '#tech-501',
      },
      items: [
        {
          id: 502,
          headline: 'Tech Innovations Reshaping the Retail Landscape: AI Payments',
          time: '55min',
          image: home2,
          link: '#tech-502',
        },
        {
          id: 503,
          headline: 'Balancing Work and Wellness: Tech Solutions for Healthy',
          time: '1h',
          image: home3,
          link: '#tech-503',
        },
        {
          id: 504,
          headline: 'The Importance of Sleep: Tips for Better Rest and Recovery',
          time: '2h',
          image: home1,
          link: '#tech-504',
        },
      ],
    },
    {
      key: 'business',
      title: 'BUSINESS',
      href: '#business',
      lead: {
        id: 511,
        image: home2,
        time: '12h',
        headline: 'The Future of Sustainable Living: Driving Eco-Friendly Lifestyles',
        author: 'Anna Luis',
        avatar: home3,
        comments: 1,
        link: '#business-511',
      },
      items: [
        {
          id: 512,
          headline: 'Business Agility the Digital Age: Leveraging AI and Automation',
          time: '7d',
          image: home3,
          link: '#business-512',
        },
        {
          id: 513,
          headline: 'The Art of Baking: From Classic Bread to Artisan Pastries',
          time: '9d',
          image: home1,
          link: '#business-513',
        },
        {
          id: 514,
          headline: 'AI and Marketing: Unlocking Customer Insights',
          time: '16d',
          image: home2,
          link: '#business-514',
        },
      ],
    },
    {
      key: 'arts',
      title: 'ARTS & ENTERTAINMENTS',
      href: '#arts-entertainments',
      lead: {
        id: 521,
        image: home3,
        time: '23d',
        headline: 'Hidden Gems: Underrated Travel Destinations Around the World',
        author: 'David Peterson',
        avatar: home1,
        comments: 15,
        link: '#arts-521',
      },
      items: [
        {
          id: 522,
          headline: 'Eco-Tourism: Traveling Responsibly and Sustainably',
          time: '29d',
          image: home1,
          link: '#arts-522',
        },
        {
          id: 523,
          headline: 'Solo Travel: Some Tips and Destinations for the Adventurous...',
          time: '2mo',
          image: home2,
          link: '#arts-523',
        },
        {
          id: 524,
          headline: 'AI-Powered Financial Planning: How Algorithms Revolutionizing',
          time: '2mo',
          image: home3,
          link: '#arts-524',
        },
      ],
    },
  ];

  return (
    <section className="HomeFive" aria-label="Tech, Business, and Arts & Entertainments">
      <div className="HomeFive-container">
        <div className="HomeFive-grid">
          {sections.map((section) => (
            <div key={section.key} className="HomeFive-column">
              <div className="HomeFive-header">
                <a href={section.href} className="HomeFive-heading-link">
                  <h2 className="HomeFive-heading">{section.title}</h2>
                  <ChevronRightIcon />
                </a>
              </div>

              <a href={section.lead.link} className="HomeFive-lead-card">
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
              </a>

              <div className="HomeFive-list">
                {section.items.map((item) => (
                  <a key={item.id} href={item.link} className="HomeFive-item">
                    <div className="HomeFive-item-content">
                      <h4 className="HomeFive-item-title">{item.headline}</h4>
                      <span className="HomeFive-item-time">{item.time}</span>
                    </div>

                    <div className="HomeFive-item-thumb">
                      <img src={item.image} alt={item.headline} />
                    </div>
                  </a>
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