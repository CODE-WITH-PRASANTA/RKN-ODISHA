import React, { useState, useEffect } from 'react';
import './Topbar.css';

const Topbar = () => {
  const [isHiddenOnScroll, setIsHiddenOnScroll] = useState(false);

  const newsHeadlines = [
    {
      id: 1,
      title: 'Tech Solutions for Healthy Living: Transforming Modern Healthcare',
      link: '#news-1',
    },
    {
      id: 2,
      title: 'The Importance of Sleep: Tips for Better Rest and Recovery',
      link: '#news-2',
    },
    {
      id: 3,
      title: 'The Future of Sustainable Living: Driving Eco-Friendly Lifestyles',
      link: '#news-3',
    },
    {
      id: 4,
      title: 'Business Agility the Digital Age: Leveraging AI and Automation',
      link: '#news-4',
    },
    {
      id: 5,
      title: 'The Rise of AI-Powered Tools in Next-Gen Enterprise Workflows',
      link: '#news-5',
    },
  ];

  // Duplicating the items creates a seamless, infinite continuous marquee loop
  const seamlessNewsList = [...newsHeadlines, ...newsHeadlines];

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY || window.pageYOffset || 0;
      setIsHiddenOnScroll(currentScrollY > 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={`Topbar ${isHiddenOnScroll ? 'is-scrolled-hidden' : ''}`}>
      <div className="Topbar-container">
        <div className="Topbar-track">
          {seamlessNewsList.map((item, index) => (
            <div className="Topbar-item" key={`${item.id}-${index}`}>
              <a href={item.link} className="Topbar-link">
                {item.title}
              </a>
              <span className="Topbar-dot" aria-hidden="true"></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Topbar;