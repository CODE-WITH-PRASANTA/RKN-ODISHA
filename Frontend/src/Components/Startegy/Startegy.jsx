import React, { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchPublishedNews,
  filterNewsByCategory,
  formatDisplayDate,
  getArticleLink,
  resolveNewsImage,
} from '../../utils/newsStore';
import './Startegy.css';

import strategyImg from '../../assets/newsletter.webp';
import post1 from '../../assets/post-1.webp';
import post2 from '../../assets/post-2.webp';
import post3 from '../../assets/post-3.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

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

const ChevronLeftNavIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const ChevronRightNavIcon = () => (
  <svg
    width="15"
    height="15"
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

const PlayTriangleIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

const CommentIcon = () => (
  <svg
    width="13"
    height="13"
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

const POSTS_PER_PAGE = 15;

const Startegy = () => {
  const { category } = useParams();
  const decodedCategory = category ? decodeURIComponent(category) : '';
  const [currentPage, setCurrentPage] = useState(1);
  const [liveNews, setLiveNews] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    setCurrentPage(1);
    window.scrollTo(0, 0);
  }, [decodedCategory]);

  useEffect(() => {
    let active = true;
    fetchPublishedNews()
      .then((list) => {
        if (active) setLiveNews(list);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const fallbackPosts = [
    {
      id: 1,
      category: 'World',
      isVideo: true,
      image: strategyImg,
      title: 'Solar & Clean Energy Strategy: Scaling Regional Infrastructure',
      author: 'Jason Blake',
      avatar: post1,
      date: 'Mar 8, 2024',
      comments: 100,
      link: '#strategy-post-1',
    },
    {
      id: 2,
      category: 'Opinions',
      isVideo: true,
      image: post2,
      title: 'Workplace Safety & Operational Strategy in Heavy Industry',
      author: 'Sarah Eddrissi',
      avatar: post2,
      date: 'Mar 8, 2024',
      comments: 0,
      link: '#strategy-post-2',
    },
    {
      id: 3,
      category: 'Politics',
      isVideo: true,
      image: post3,
      title: 'Digital Governance & Civic Engagement Strategy for Cities',
      author: 'Sarah Eddrissi',
      avatar: post3,
      date: 'Mar 8, 2024',
      comments: 0,
      link: '#strategy-post-3',
    },
    {
      id: 4,
      category: 'Politics',
      isVideo: false,
      image: strategyImg,
      title: 'The Future of Sustainable Living: Driving Eco-Friendly Lifestyles',
      author: 'Anna Luis',
      avatar: post1,
      date: 'Mar 7, 2024',
      comments: 1,
      link: '#strategy-post-4',
    },
    {
      id: 5,
      category: 'Opinions',
      isVideo: true,
      image: post1,
      title: 'Business Agility the Digital Age: Leveraging AI and Automation',
      author: 'Nisi Nyung',
      avatar: post2,
      date: 'Mar 1, 2024',
      comments: 23,
      link: '#strategy-post-5',
    },
    {
      id: 6,
      category: 'World',
      isVideo: true,
      image: post2,
      title: 'The Art of Baking: From Classic Bread to Artisan Pastries',
      author: 'Nisi Nyung',
      avatar: post3,
      date: 'Feb 28, 2024',
      comments: 112,
      link: '#strategy-post-6',
    },
    {
      id: 7,
      category: 'Media',
      isVideo: false,
      image: post3,
      title: 'Creative Direction & Visual Storytelling for Modern Media Teams',
      author: 'Anna Luis',
      avatar: post1,
      date: 'Feb 22, 2024',
      comments: 9,
      link: '#strategy-post-7',
    },
    {
      id: 8,
      category: 'World',
      isVideo: false,
      image: strategyImg,
      title: 'Next-Gen AI Systems: Strategic Roadmaps for Enterprises',
      author: 'David Peterson',
      avatar: post2,
      date: 'Feb 18, 2024',
      comments: 15,
      link: '#strategy-post-8',
    },
    {
      id: 9,
      category: 'Politics',
      isVideo: false,
      image: post1,
      title: 'Community-First Policy Planning & Regional Growth Models',
      author: 'Jason Blake',
      avatar: post3,
      date: 'Feb 14, 2024',
      comments: 6,
      link: '#strategy-post-9',
    },
    {
      id: 10,
      category: 'Opinions',
      isVideo: false,
      image: post2,
      title: 'A Guide to The Rise of Gourmet Street Food: Trends and Top Picks',
      author: 'Jason Blake',
      avatar: post1,
      date: 'Sep 8, 2023',
      comments: 2,
      link: '#strategy-post-10',
    },
    {
      id: 11,
      category: 'Media',
      isVideo: false,
      image: strategyImg,
      title: 'Gaming in the Age of AI: Strategies for Startups',
      author: 'Peter Sawyer',
      avatar: post2,
      date: 'Jun 8, 2023',
      comments: 19,
      link: '#strategy-post-11',
    },
    {
      id: 12,
      category: 'Opinions',
      isVideo: false,
      image: post3,
      title: 'Top Independent Contractors to Invest in Best of Startups',
      author: 'David Peterson',
      avatar: post3,
      date: 'Mar 8, 2023',
      comments: 12,
      link: '#strategy-post-12',
    },
    {
      id: 13,
      category: 'World',
      isVideo: true,
      image: post1,
      title: 'Smart Homes, Smarter Living: Exploring IoT and AI',
      author: 'David Peterson',
      avatar: post1,
      date: 'Feb 19, 2023',
      comments: 18,
      link: '#strategy-post-13',
    },
    {
      id: 14,
      category: 'Politics',
      isVideo: false,
      image: strategyImg,
      title: 'Eco-Tourism: Traveling Responsibly and Sustainably',
      author: 'Anna Luis',
      avatar: post2,
      date: 'Jan 29, 2023',
      comments: 20,
      link: '#strategy-post-14',
    },
    {
      id: 15,
      category: 'Media',
      isVideo: false,
      image: post2,
      title: 'AI-Powered Financial Planning: How Algorithms Revolutionizing',
      author: 'Peter Sawyer',
      avatar: post3,
      date: 'Jan 12, 2023',
      comments: 11,
      link: '#strategy-post-15',
    },
    {
      id: 16,
      category: 'World',
      isVideo: true,
      image: strategyImg,
      title: 'Odisha Coastal Corridor: Trade, Ports & Logistics Strategy',
      author: 'RKN Bureau',
      avatar: post1,
      date: 'Dec 20, 2022',
      comments: 24,
      link: '#strategy-post-16',
    },
    {
      id: 17,
      category: 'Opinions',
      isVideo: false,
      image: post1,
      title: 'Long-Term Brand Building in High-Speed Digital News Cycles',
      author: 'Sarah Eddrissi',
      avatar: post2,
      date: 'Dec 11, 2022',
      comments: 7,
      link: '#strategy-post-17',
    },
    {
      id: 18,
      category: 'Politics',
      isVideo: false,
      image: post2,
      title: 'Skill Development & Youth Entrepreneurship Policy Frameworks',
      author: 'Jason Blake',
      avatar: post3,
      date: 'Nov 28, 2022',
      comments: 14,
      link: '#strategy-post-18',
    },
    {
      id: 19,
      category: 'Media',
      isVideo: true,
      image: post3,
      title: 'Cross-Platform Video Strategy for Regional Publishers',
      author: 'Nisi Nyung',
      avatar: post1,
      date: 'Nov 15, 2022',
      comments: 9,
      link: '#strategy-post-19',
    },
    {
      id: 20,
      category: 'World',
      isVideo: false,
      image: strategyImg,
      title: 'Sustainable Supply Chains & Resilient Regional Markets',
      author: 'David Peterson',
      avatar: post2,
      date: 'Nov 4, 2022',
      comments: 16,
      link: '#strategy-post-20',
    },
  ];

  const dbMatches = decodedCategory
    ? filterNewsByCategory(liveNews, decodedCategory)
    : liveNews;

  const strategyPosts = dbMatches.map((item) => ({
    id: item._id || item.id,
    category: item.category || decodedCategory || 'News',
    isVideo: Array.isArray(item.videos) && item.videos.length > 0,
    image: resolveNewsImage(item.image, strategyImg),
    title: item.title,
    author: item.author || 'RKN Odisha',
    avatar: resolveNewsImage(item.authorImage, post1),
    date: formatDisplayDate(item),
    comments: Number(item.views) || 0,
    link: getArticleLink(item),
  }));

  const headingLabel = decodedCategory || 'All News';
  const totalPosts = strategyPosts.length;
  const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE));
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const currentPosts = strategyPosts.slice(
    startIndex,
    startIndex + POSTS_PER_PAGE
  );

  const handlePageChange = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages || pageNumber === currentPage) {
      return;
    }
    setCurrentPage(pageNumber);
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="Startegy"
      aria-label="Category Strategy Archive"
    >
      {/* ================= BREADCRUMB BAR ================= */}
      <div className="Startegy-breadcrumb-bar">
        <div className="Startegy-container">
          <nav className="Startegy-breadcrumb" aria-label="Breadcrumb">
            <Link to="/" className="Startegy-breadcrumb-link">
              Home
            </Link>
            <span className="Startegy-breadcrumb-sep" aria-hidden="true">
              <ChevronRightSmallIcon />
            </span>
            <Link to="/startegy" className="Startegy-breadcrumb-link">
              News
            </Link>
            <span className="Startegy-breadcrumb-sep" aria-hidden="true">
              <ChevronRightSmallIcon />
            </span>
            <span className="Startegy-breadcrumb-current">{headingLabel}</span>
          </nav>
        </div>
      </div>

      <div className="Startegy-container">
        {/* ================= CATEGORY HERO HEADER ================= */}
        <header className="Startegy-hero">
          <div className="Startegy-hero-main">
            <span className="Startegy-eyebrow">RKN ODISHA • CATEGORY ARCHIVE</span>
            <h1 className="Startegy-heading" style={{ marginBottom: 0 }}>
              Category: <span className="Startegy-heading-accent">{headingLabel}</span>
            </h1>
          </div>
          <div className="Startegy-hero-meta">
            <div className="Startegy-hero-count">
              <strong>{totalPosts}</strong>
              <span>{totalPosts === 1 ? 'Story' : 'Stories'}</span>
            </div>
          </div>
        </header>

        {/* ================= 3-COLUMN POSTS GRID (15 PER PAGE) ================= */}
        <div className="Startegy-grid">
          {currentPosts.map((post) => (
            <article key={post.id} className="Startegy-card">
              <Link to={post.link} className="Startegy-thumb-link">
                <div className="Startegy-thumb">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="Startegy-img"
                  />

                  <span className="Startegy-badge">{post.category}</span>

                  {post.isVideo && (
                    <span className="Startegy-video-icon" aria-label="Video post">
                      <PlayTriangleIcon />
                    </span>
                  )}
                </div>
              </Link>

              <div className="Startegy-body">
                <Link to={post.link} className="Startegy-title-link">
                  <h2 className="Startegy-title">{post.title}</h2>
                </Link>

                <div className="Startegy-meta">
                  <div className="Startegy-author">
                    <img
                      src={post.avatar}
                      alt={post.author}
                      className="Startegy-avatar"
                    />
                    <span className="Startegy-author-name">{post.author}</span>
                  </div>

                  <span className="Startegy-date">{post.date}</span>

                  <span className="Startegy-comments">
                    <CommentIcon />
                    <span>{post.comments}</span>
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* ================= PAGINATION (AFTER 15 POSTS) ================= */}
        <div className="Startegy-pagination-wrap">
          <nav className="Startegy-pagination" aria-label="Strategy pagination">
            <button
              type="button"
              className="Startegy-page-arrow"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeftNavIcon />
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={`Startegy-page-num ${
                    currentPage === pageNum ? 'is-active' : ''
                  }`}
                  onClick={() => handlePageChange(pageNum)}
                  aria-current={currentPage === pageNum ? 'page' : undefined}
                >
                  {pageNum}
                </button>
              )
            )}

            <button
              type="button"
              className="Startegy-page-arrow"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRightNavIcon />
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
};

export default Startegy;