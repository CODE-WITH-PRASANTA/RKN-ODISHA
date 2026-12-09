import React, { useState, useEffect, useRef } from 'react';
import './Navbar.css';

import logoImg from '../../assets/logo.png';
import latest1 from '../../assets/post-1.webp';
import latest2 from '../../assets/post-2.webp';
import latest3 from '../../assets/post-3.webp';
import latest4 from '../../assets/post-full.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const BankIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21h18" />
    <path d="M3 10h18" />
    <path d="M5 6l7-3 7 3" />
    <path d="M4 10v11" />
    <path d="M20 10v11" />
    <path d="M8 14v3" />
    <path d="M12 14v3" />
    <path d="M16 14v3" />
  </svg>
);

const ChevronDownIcon = ({ rotated }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`Navbar-chevron ${rotated ? 'is-rotated' : ''}`}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ChevronLeftIcon = ({ expanded }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`Navbar-sidebar-arrow ${expanded ? 'is-expanded' : ''}`}
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const BagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

const UserIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const SearchIcon = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.85"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const CloseIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const CommentIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const XSocialIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YoutubeIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const GlobeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const MoreDotsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="5" cy="12" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="19" cy="12" r="2" />
  </svg>
);

const Navbar = () => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [latestActiveTab, setLatestActiveTab] = useState('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarAccordion, setSidebarAccordion] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isStickyScrolled, setIsStickyScrolled] = useState(false);
  const [navbarHeight, setNavbarHeight] = useState(162);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  const closeTimeoutRef = useRef(null);
  const headerRef = useRef(null);

  const handleMouseEnter = (menuKey) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setActiveDropdown(menuKey);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 180);
  };

  const handleDropdownToggleClick = (e, menuKey) => {
    e.preventDefault();
    setActiveDropdown((prev) => (prev === menuKey ? null : menuKey));
  };

  const toggleSidebar = () => {
    setActiveDropdown(null);
    setIsSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
    setSidebarAccordion(null);
  };

  const toggleSidebarAccordion = (section) => {
    setSidebarAccordion((prev) => (prev === section ? null : section));
  };

  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current && !isStickyScrolled) {
        setNavbarHeight(headerRef.current.offsetHeight);
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [isStickyScrolled, isSearchOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      setIsStickyScrolled(scrollY > 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setActiveDropdown(null);
        closeSidebar();
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus('Subscribed successfully!');
    setNewsletterEmail('');
    setTimeout(() => setNewsletterStatus(''), 3000);
  };

  const directoryColumns = [
    ['Trending', 'Politics', 'Opinions', 'World', 'Media'],
    ['Tech', 'Business', 'Fashion', 'Arts', 'Food'],
    ['Economy', 'Finance', 'Education', 'Health', 'National'],
    ['E-Books', 'Press', 'Podcasts', 'Entertainments', 'Weather'],
  ];

  const latestCategories = ['All', 'Politics', 'Opinions', 'World', 'Media'];

  const latestArticlesByTab = {
    All: [
      {
        id: 1,
        image: latest1,
        title: 'The Future of Sustainable Living: Driving Eco-Friendly...',
        time: '2mo',
        comments: 1,
      },
      {
        id: 2,
        image: latest2,
        title: 'Smart Homes, Smarter Living: Exploring IoT and AI',
        time: '23d',
        comments: 15,
      },
      {
        id: 3,
        image: latest3,
        title: 'How Businesses Are Adapting to E-Commerce and AI...',
        time: '29d',
        comments: 20,
      },
      {
        id: 4,
        image: latest4,
        title: 'Technology: Wearables, AR, and AI in the Apparel Industry',
        time: '2mo',
        comments: 5,
      },
    ],
    Politics: [
      {
        id: 5,
        image: latest2,
        title: 'Policy Reforms & Governance: Key Legislative Updates...',
        time: '3h',
        comments: 12,
      },
      {
        id: 6,
        image: latest1,
        title: 'State Infrastructure Development & Public Welfare Initiatives',
        time: '6h',
        comments: 8,
      },
      {
        id: 7,
        image: latest4,
        title: 'Economic Summit Highlights: Regional Trade & Cooperation',
        time: '1d',
        comments: 19,
      },
      {
        id: 8,
        image: latest3,
        title: 'Election Commission Announces New Digital Voter Services',
        time: '2d',
        comments: 4,
      },
    ],
    Opinions: [
      {
        id: 9,
        image: latest3,
        title: 'Editorial: Why Digital Literacy Is Crucial for Rural Growth',
        time: '5h',
        comments: 9,
      },
      {
        id: 10,
        image: latest4,
        title: 'Balancing Rapid Urbanization with Environmental Heritage',
        time: '1d',
        comments: 14,
      },
      {
        id: 11,
        image: latest1,
        title: 'The Changing Face of Regional Journalism in the AI Era',
        time: '3d',
        comments: 7,
      },
      {
        id: 12,
        image: latest2,
        title: 'Youth Entrepreneurship: Building Scalable Startups in Odisha',
        time: '4d',
        comments: 11,
      },
    ],
    World: [
      {
        id: 13,
        image: latest4,
        title: 'Global Climate Accord: Nations Pledge Accelerated Green Goals',
        time: '1h',
        comments: 22,
      },
      {
        id: 14,
        image: latest3,
        title: 'International Markets Respond to New Tech Supply Chain Shifts',
        time: '8h',
        comments: 16,
      },
      {
        id: 15,
        image: latest2,
        title: 'Breakthroughs in Renewable Energy Storage Across Europe & Asia',
        time: '2d',
        comments: 31,
      },
      {
        id: 16,
        image: latest1,
        title: 'Space Exploration Milestones: Upcoming Lunar & Mars Missions',
        time: '5d',
        comments: 18,
      },
    ],
    Media: [
      {
        id: 17,
        image: latest1,
        title: 'Streaming Revolution: Regional Cinema Reaches Global Audiences',
        time: '4h',
        comments: 6,
      },
      {
        id: 18,
        image: latest2,
        title: 'Podcasts & Audio Storytelling Reshape Daily News Consumption',
        time: '1d',
        comments: 10,
      },
      {
        id: 19,
        image: latest3,
        title: 'Behind the Lens: Documentary Filmmakers Spotlight Local Culture',
        time: '3d',
        comments: 13,
      },
      {
        id: 20,
        image: latest4,
        title: 'Next-Gen Broadcast Studios Adopt Real-Time Virtual Production',
        time: '6d',
        comments: 9,
      },
    ],
  };

  const categoryMegaMenus = {
    Politics: [
      {
        id: 1,
        image: latest1,
        title: 'The Importance of Sleep: Tips for Better Rest and Recovery',
        time: '2h',
        comments: 0,
      },
      {
        id: 2,
        image: latest2,
        title: 'The Future of Sustainable Living: Driving Eco-Friendly...',
        time: '12h',
        comments: 1,
      },
      {
        id: 3,
        image: latest3,
        title: 'Eco-Tourism: Traveling Responsibly and Sustainably',
        time: '29d',
        comments: 20,
      },
      {
        id: 4,
        image: latest4,
        title: 'Tech Tools for your Time Management: Enhancing...',
        time: '3mo',
        comments: 19,
      },
      {
        id: 5,
        image: latest1,
        title: 'Potential of Immersive Technologies help your...',
        time: '1yr',
        comments: 45,
      },
    ],
    Opinions: [
      {
        id: 6,
        image: latest2,
        title: 'Balancing Work and Wellness: Tech Solutions for Healthy',
        time: '1h',
        comments: 0,
      },
      {
        id: 7,
        image: latest3,
        title: 'Business Agility the Digital Age: Leveraging AI and...',
        time: '7d',
        comments: 23,
      },
      {
        id: 8,
        image: latest4,
        title: 'A Guide to The Rise of Gourmet Street Food: Trend...',
        time: '6mo',
        comments: 2,
      },
      {
        id: 9,
        image: latest1,
        title: 'Top Independent Contractors to Invest in Best of Startups',
        time: '1yr',
        comments: 12,
      },
      {
        id: 10,
        image: latest2,
        title: 'The Future of Sustainable Living: Driving Eco-Friendly...',
        time: '2mo',
        comments: 1,
      },
    ],
    World: [
      {
        id: 11,
        image: latest1,
        title: 'The Rise of AI-Powered Personal Assistants: How Th...',
        time: '1min',
        comments: 2,
      },
      {
        id: 12,
        image: latest2,
        title: 'Tech Innovations Reshaping the Retail Landscape: AI...',
        time: '55min',
        comments: 100,
      },
      {
        id: 13,
        image: latest3,
        title: 'The Art of Baking: From Classic Bread to Artisan...',
        time: '9d',
        comments: 112,
      },
      {
        id: 14,
        image: latest4,
        title: 'Hidden Gems: Underrated Travel Destinations Around...',
        time: '23d',
        comments: 15,
      },
      {
        id: 15,
        image: latest1,
        title: 'AI-Powered Financial Planning: How Algorithms...',
        time: '2mo',
        comments: 2,
      },
    ],
    Media: [
      {
        id: 16,
        image: latest3,
        title: 'Digital Broadcasting Trends Transforming Live Newsrooms',
        time: '35min',
        comments: 4,
      },
      {
        id: 17,
        image: latest4,
        title: 'How Short-Form Video Is Redefining Visual Storytelling',
        time: '6h',
        comments: 19,
      },
      {
        id: 18,
        image: latest1,
        title: 'Inside the Evolution of Regional OTT & Documentary Content',
        time: '4d',
        comments: 27,
      },
      {
        id: 19,
        image: latest2,
        title: 'Photojournalism in Focus: Capturing Stories That Matter',
        time: '2w',
        comments: 9,
      },
      {
        id: 20,
        image: latest3,
        title: 'The Future of Interactive News & Audience Engagement',
        time: '1mo',
        comments: 41,
      },
    ],
  };

  const navLinks = [
    { label: 'Latest', hasDropdown: true },
    { label: 'Politics', hasDropdown: true },
    { label: 'Opinions', hasDropdown: true },
    { label: 'World', hasDropdown: true },
    { label: 'Media', hasDropdown: true },
    { label: 'Tech', hasDropdown: false },
    { label: 'Business', hasDropdown: false },
    { label: 'Fashion', hasDropdown: false },
    { label: 'Arts & Entertainments', hasDropdown: false },
    { label: 'Food', hasDropdown: false },
    { label: 'E-Books', hasDropdown: false },
  ];

  return (
    <>
      {isStickyScrolled && (
        <div
          className="Navbar-spacer"
          style={{ height: `${navbarHeight}px` }}
          aria-hidden="true"
        />
      )}

      <header
        ref={headerRef}
        className={`Navbar ${isStickyScrolled ? 'is-sticky-active' : ''}`}
        onMouseLeave={handleMouseLeave}
      >
        {/* ================= TOP ROW + CONTAINED MEGA DROPDOWNS ================= */}
        <div className="Navbar-top">
          <div className="Navbar-top-inner">
            <button
              type="button"
              className={`Navbar-bank-btn ${activeDropdown === 'directory' ? 'is-active' : ''}`}
              aria-label="Open sections directory"
              aria-expanded={activeDropdown === 'directory'}
              onMouseEnter={() => handleMouseEnter('directory')}
              onClick={() =>
                setActiveDropdown((prev) => (prev === 'directory' ? null : 'directory'))
              }
            >
              <BankIcon />
            </button>

            <nav className="Navbar-links" aria-label="Primary categories">
              {navLinks.map((item) => {
                const isOpen = activeDropdown === item.label;
                return (
                  <div
                    key={item.label}
                    className="Navbar-link-wrapper"
                    onMouseEnter={() =>
                      item.hasDropdown
                        ? handleMouseEnter(item.label)
                        : handleMouseEnter(null)
                    }
                  >
                    <a
                      href={`#${item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className={`Navbar-link ${isOpen ? 'is-active' : ''}`}
                      onClick={(e) => {
                        if (item.hasDropdown) {
                          handleDropdownToggleClick(e, item.label);
                        }
                      }}
                    >
                      <span>{item.label}</span>
                      {item.hasDropdown && <ChevronDownIcon rotated={isOpen} />}
                    </a>
                  </div>
                );
              })}

              <button
                type="button"
                className="Navbar-more-btn"
                aria-label="More categories"
                onMouseEnter={() => handleMouseEnter('directory')}
                onClick={() =>
                  setActiveDropdown((prev) => (prev === 'directory' ? null : 'directory'))
                }
              >
                <MoreDotsIcon />
              </button>
            </nav>
          </div>

          {/* 1. Bank Icon Directory + Newsletter Dropdown */}
          <div
            className={`Navbar-dropdown ${
              activeDropdown === 'directory' ? 'is-open' : ''
            }`}
            onMouseEnter={() => handleMouseEnter('directory')}
          >
            <div className="Navbar-dropdown-inner Navbar-directory-grid">
              <div className="Navbar-directory-links">
                {directoryColumns.map((col, colIdx) => (
                  <ul className="Navbar-directory-col" key={colIdx}>
                    {col.map((linkText) => (
                      <li key={linkText}>
                        <a
                          href={`#${linkText.toLowerCase()}`}
                          className="Navbar-directory-link"
                          onClick={() => setActiveDropdown(null)}
                        >
                          {linkText}
                        </a>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>

              <div className="Navbar-newsletter">
                <h4 className="Navbar-newsletter-title">Newsletter</h4>
                <form
                  className="Navbar-newsletter-form"
                  onSubmit={handleNewsletterSubmit}
                >
                  <input
                    type="email"
                    placeholder="Your email address.."
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="Navbar-newsletter-input"
                    required
                  />
                  <button type="submit" className="Navbar-newsletter-btn">
                    Subscribe
                  </button>
                </form>
                <p className="Navbar-newsletter-note">
                  {newsletterStatus || "Do not worry, we don't spam!"}
                </p>

                <div className="Navbar-social-row">
                  <a href="#facebook" aria-label="Facebook" className="Navbar-social-icon">
                    <FacebookIcon />
                  </a>
                  <a href="#x" aria-label="X" className="Navbar-social-icon">
                    <XSocialIcon size={15} />
                  </a>
                  <a href="#instagram" aria-label="Instagram" className="Navbar-social-icon">
                    <InstagramIcon size={16} />
                  </a>
                  <a href="#youtube" aria-label="YouTube" className="Navbar-social-icon">
                    <YoutubeIcon size={18} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 2. "Latest" Tabbed Mega Dropdown */}
          <div
            className={`Navbar-dropdown ${
              activeDropdown === 'Latest' ? 'is-open' : ''
            }`}
            onMouseEnter={() => handleMouseEnter('Latest')}
          >
            <div className="Navbar-dropdown-inner Navbar-latest-layout">
              <div className="Navbar-latest-tabs">
                {latestCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`Navbar-latest-tab ${
                      latestActiveTab === cat ? 'is-active' : ''
                    }`}
                    onMouseEnter={() => setLatestActiveTab(cat)}
                    onClick={() => setLatestActiveTab(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="Navbar-latest-cards">
                {(latestArticlesByTab[latestActiveTab] || latestArticlesByTab.All).map(
                  (article) => (
                    <a
                      key={article.id}
                      href={`#article-${article.id}`}
                      className="Navbar-card"
                      onClick={() => setActiveDropdown(null)}
                    >
                      <div className="Navbar-card-thumb">
                        <img
                          src={article.image}
                          alt={article.title}
                        />
                      </div>
                      <h5 className="Navbar-card-title">{article.title}</h5>
                      <div className="Navbar-card-meta">
                        <span>{article.time}</span>
                        <span className="Navbar-meta-dot">•</span>
                        <span className="Navbar-meta-comments">
                          <CommentIcon />
                          {article.comments}
                        </span>
                      </div>
                    </a>
                  )
                )}
              </div>
            </div>
          </div>

          {/* 3. Politics / Opinions / World / Media 5-Column Mega Dropdown */}
          {['Politics', 'Opinions', 'World', 'Media'].map((categoryKey) => (
            <div
              key={categoryKey}
              className={`Navbar-dropdown ${
                activeDropdown === categoryKey ? 'is-open' : ''
              }`}
              onMouseEnter={() => handleMouseEnter(categoryKey)}
            >
              <div className="Navbar-dropdown-inner Navbar-five-grid">
                {categoryMegaMenus[categoryKey].map((article) => (
                  <a
                    key={article.id}
                    href={`#article-${article.id}`}
                    className="Navbar-card"
                    onClick={() => setActiveDropdown(null)}
                  >
                    <div className="Navbar-card-thumb">
                      <img
                        src={article.image}
                        alt={article.title}
                      />
                    </div>
                    <h5 className="Navbar-card-title">{article.title}</h5>
                    <div className="Navbar-card-meta">
                      <span>{article.time}</span>
                      <span className="Navbar-meta-dot">•</span>
                      <span className="Navbar-meta-comments">
                        <CommentIcon />
                        {article.comments}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ================= BOTTOM ROW: HAMBURGER + LIVE | BIG LOGO | ACTIONS ================= */}
        <div className="Navbar-main">
          <div className="Navbar-main-inner">
            <div className="Navbar-left">
              <button
                type="button"
                className="Navbar-hamburger"
                onClick={toggleSidebar}
                aria-label="Open navigation menu"
                aria-expanded={isSidebarOpen}
              >
                <span className="Navbar-bar"></span>
                <span className="Navbar-bar"></span>
              </button>

              <a href="#live" className="Navbar-live-pill Navbar-live-desktop">
                <span className="Navbar-live-dot" aria-hidden="true"></span>
                <span>Live</span>
              </a>
            </div>

            <div className="Navbar-center">
              <a href="/" className="Navbar-logo-link" aria-label="RKN Odisha Home">
                <img
                  src={logoImg}
                  alt="RKN Odisha"
                  className="Navbar-logo"
                />
              </a>
            </div>

            <div className="Navbar-right">
              <a href="#live" className="Navbar-live-pill Navbar-live-mobile">
                <span className="Navbar-live-dot" aria-hidden="true"></span>
                <span>Live</span>
              </a>

              <button
                type="button"
                className="Navbar-action-btn"
                aria-label="Shop or Saved Editions"
              >
                <BagIcon />
              </button>

              <button
                type="button"
                className="Navbar-action-btn Navbar-profile-btn"
                aria-label="User Account"
              >
                <UserIcon />
              </button>

              <button
                type="button"
                className={`Navbar-action-btn ${isSearchOpen ? 'is-active' : ''}`}
                onClick={() => setIsSearchOpen((prev) => !prev)}
                aria-label="Search News"
              >
                {isSearchOpen ? <CloseIcon size={20} /> : <SearchIcon size={20} />}
              </button>
            </div>
          </div>

          <div className={`Navbar-searchbar ${isSearchOpen ? 'is-open' : ''}`}>
            <div className="Navbar-searchbar-inner">
              <SearchIcon size={18} className="Navbar-searchbar-icon" />
              <input
                type="text"
                placeholder="Search breaking news, politics, Odisha updates..."
                className="Navbar-searchbar-input"
              />
              <button type="button" className="Navbar-searchbar-submit">
                Search
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================= SLIDE-IN LEFT SIDEBAR DRAWER ================= */}
      <div
        className={`Navbar-overlay ${isSidebarOpen ? 'is-visible' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside
        className={`Navbar-sidebar ${isSidebarOpen ? 'is-open' : ''}`}
        aria-label="Mobile and side navigation"
      >
        <div className="Navbar-sidebar-header">
          <a
            href="/"
            className="Navbar-sidebar-logo-link"
            onClick={closeSidebar}
          >
            <img
              src={logoImg}
              alt="RKN Odisha"
              className="Navbar-sidebar-logo"
            />
          </a>

          <button
            type="button"
            className="Navbar-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <CloseIcon size={22} />
          </button>
        </div>

        <div className="Navbar-sidebar-search">
          <SearchIcon size={17} className="Navbar-sidebar-search-icon" />
          <input
            type="text"
            placeholder="Search.."
            className="Navbar-sidebar-search-input"
          />
        </div>

        <nav className="Navbar-sidebar-nav">
          <div className="Navbar-sidebar-group">
            <button
              type="button"
              className="Navbar-sidebar-item"
              onClick={() => toggleSidebarAccordion('Homepages')}
              aria-expanded={sidebarAccordion === 'Homepages'}
            >
              <span>Homepages</span>
              <ChevronLeftIcon expanded={sidebarAccordion === 'Homepages'} />
            </button>
            {sidebarAccordion === 'Homepages' && (
              <ul className="Navbar-sidebar-sublist">
                <li><a href="#home-main" onClick={closeSidebar}>Main News Edition</a></li>
                <li><a href="#home-odisha" onClick={closeSidebar}>Odisha State Desk</a></li>
                <li><a href="#home-politics" onClick={closeSidebar}>Politics & Policy</a></li>
                <li><a href="#home-business" onClick={closeSidebar}>Business & Economy</a></li>
              </ul>
            )}
          </div>

          <a href="#latest" className="Navbar-sidebar-item" onClick={closeSidebar}>
            <span>Latest</span>
          </a>

          <a href="#trending" className="Navbar-sidebar-item" onClick={closeSidebar}>
            <span>Trending</span>
          </a>

          <div className="Navbar-sidebar-group">
            <button
              type="button"
              className="Navbar-sidebar-item"
              onClick={() => toggleSidebarAccordion('Categories')}
              aria-expanded={sidebarAccordion === 'Categories'}
            >
              <span>Categories</span>
              <ChevronLeftIcon expanded={sidebarAccordion === 'Categories'} />
            </button>
            {sidebarAccordion === 'Categories' && (
              <ul className="Navbar-sidebar-sublist">
                <li><a href="#politics" onClick={closeSidebar}>Politics</a></li>
                <li><a href="#opinions" onClick={closeSidebar}>Opinions</a></li>
                <li><a href="#world" onClick={closeSidebar}>World</a></li>
                <li><a href="#media" onClick={closeSidebar}>Media</a></li>
                <li><a href="#tech" onClick={closeSidebar}>Tech</a></li>
                <li><a href="#business" onClick={closeSidebar}>Business</a></li>
                <li><a href="#fashion" onClick={closeSidebar}>Fashion</a></li>
                <li><a href="#arts-entertainments" onClick={closeSidebar}>Arts & Entertainments</a></li>
                <li><a href="#food" onClick={closeSidebar}>Food</a></li>
                <li><a href="#e-books" onClick={closeSidebar}>E-Books</a></li>
              </ul>
            )}
          </div>

          <div className="Navbar-sidebar-group">
            <button
              type="button"
              className="Navbar-sidebar-item"
              onClick={() => toggleSidebarAccordion('Shop')}
              aria-expanded={sidebarAccordion === 'Shop'}
            >
              <span>Shop</span>
              <ChevronLeftIcon expanded={sidebarAccordion === 'Shop'} />
            </button>
            {sidebarAccordion === 'Shop' && (
              <ul className="Navbar-sidebar-sublist">
                <li><a href="#ebooks" onClick={closeSidebar}>Digital E-Books</a></li>
                <li><a href="#magazines" onClick={closeSidebar}>Print Editions</a></li>
                <li><a href="#subscriptions" onClick={closeSidebar}>Premium Membership</a></li>
              </ul>
            )}
          </div>
        </nav>

        <div className="Navbar-sidebar-auth">
          <a href="#signin" className="Navbar-sidebar-auth-link" onClick={closeSidebar}>
            Sign in
          </a>
          <a href="#register" className="Navbar-sidebar-auth-link" onClick={closeSidebar}>
            Create an account
          </a>
        </div>

        <div className="Navbar-sidebar-socials">
          <a href="#medium" aria-label="Media" className="Navbar-sidebar-social">
            <GlobeIcon />
          </a>
          <a href="#x" aria-label="X" className="Navbar-sidebar-social">
            <XSocialIcon size={16} />
          </a>
          <a href="#instagram" aria-label="Instagram" className="Navbar-sidebar-social">
            <InstagramIcon size={18} />
          </a>
          <a href="#youtube" aria-label="YouTube" className="Navbar-sidebar-social">
            <YoutubeIcon size={19} />
          </a>
        </div>
      </aside>
    </>
  );
};

export default Navbar;