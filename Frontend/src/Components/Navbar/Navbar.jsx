import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  fetchAuthMe,
  fetchCartFromDb,
  getCartTotalCount,
  getStoredUser,
  getWishlistIds,
  resolveProductImage,
  subscribeShopStore,
} from "../../utils/shopStore";
import {
  fetchPublishedNews,
  filterNewsByCategory,
  formatTimeAgo,
  getArticleLink,
  getCategoryLink,
  resolveNewsImage,
} from "../../utils/newsStore";
import "./Navbar.css";

import logoImg from "../../assets/logo.png";
import latest1 from "../../assets/post-1.webp";
import latest2 from "../../assets/post-2.webp";
import latest3 from "../../assets/post-3.webp";
import latest4 from "../../assets/post-full.webp";

/* ================= SVG ICONS ================= */

const BankIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21h18 M3 10h18 M5 6l7-3 7 3 M4 10v11 M20 10v11 M8 14v3 M12 14v3 M16 14v3" />
  </svg>
);

const ChevronDownIcon = ({ rotated }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`Navbar-chevron ${rotated ? "is-rotated" : ""}`}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ChevronLeftIcon = ({ expanded }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`Navbar-sidebar-arrow ${expanded ? "is-expanded" : ""}`}>
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const HeartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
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

const SearchIcon = ({ size = 20, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className={className}>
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

/* ================= NAVBAR COMPONENT ================= */

const Navbar = () => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [latestActiveTab, setLatestActiveTab] = useState("All");

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarAccordion, setSidebarAccordion] = useState(null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState("");

  const [isStickyScrolled, setIsStickyScrolled] = useState(false);
  const [navbarHeight, setNavbarHeight] = useState(162);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");

  const [wishlistCount, setWishlistCount] = useState(() => getWishlistIds().length);
  const [cartCount, setCartCount] = useState(() => getCartTotalCount());
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [liveNews, setLiveNews] = useState([]);

  const closeTimeoutRef = useRef(null);
  const headerRef = useRef(null);

  const navigate = useNavigate();

  /* ================= ROUTE HELPERS ================= */

  const startegyPath = "/startegy";
  const articlePath = "/article";
  const galleryPath = "/gallery";

  useEffect(() => {
    const syncCounts = () => {
      setWishlistCount(getWishlistIds().length);
      setCartCount(getCartTotalCount());
      setCurrentUser(getStoredUser());
    };
    syncCounts();
    fetchAuthMe();
    fetchCartFromDb();
    fetchPublishedNews().then(setLiveNews);
    return subscribeShopStore(syncCounts);
  }, []);

  const closeDropdown = () => {
    setActiveDropdown(null);

    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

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

  const toggleSidebar = () => {
    closeDropdown();
    setIsSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
    setSidebarAccordion(null);
  };

  const toggleSidebarAccordion = (section) => {
    setSidebarAccordion((prev) =>
      prev === section ? null : section
    );
  };

  /* ================= EFFECTS ================= */

  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current && !isStickyScrolled) {
        setNavbarHeight(headerRef.current.offsetHeight);
      }
    };

    updateHeight();

    window.addEventListener("resize", updateHeight);

    return () => {
      window.removeEventListener("resize", updateHeight);
    };
  }, [isStickyScrolled, isSearchOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;

      setIsStickyScrolled(scrollY > 40);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        closeDropdown();
        closeSidebar();
        setIsSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleEsc);

    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isSidebarOpen
      ? "hidden"
      : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  /* ================= SEARCH ================= */

  const handleHeaderSearchSubmit = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) return;

    setIsSearchOpen(false);

    navigate(
      `/search?q=${encodeURIComponent(searchQuery.trim())}`
    );
  };

  const handleSidebarSearchSubmit = (e) => {
    e.preventDefault();

    if (!sidebarSearchQuery.trim()) return;

    closeSidebar();

    navigate(
      `/search?q=${encodeURIComponent(
        sidebarSearchQuery.trim()
      )}`
    );
  };

  /* ================= NEWSLETTER ================= */

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();

    if (!newsletterEmail.trim()) return;

    setNewsletterStatus("Subscribed successfully!");
    setNewsletterEmail("");

    setTimeout(() => {
      setNewsletterStatus("");
    }, 3000);
  };

  /* ================= DIRECTORY LINKS ================= */

  const allDirectoryItems = [
    { label: "Trending", path: getCategoryLink("Trending") },
    { label: "Odisha", path: getCategoryLink("Odisha") },
    { label: "Local", path: getCategoryLink("Local") },
    { label: "Anugola", path: getCategoryLink("Anugola") },
    { label: "Chhendipada", path: getCategoryLink("Chhendipada") },
    { label: "ରାଶିଫଳ", path: getCategoryLink("ରାଶିଫଳ") },
    { label: "Devotional", path: getCategoryLink("Devotional") },
    { label: "Politics", path: getCategoryLink("Politics") },
    { label: "Crime", path: getCategoryLink("Crime") },
    { label: "Sports", path: getCategoryLink("Sports") },
    { label: "Entertainment", path: getCategoryLink("Entertainment") },
    { label: "Opinions", path: getCategoryLink("Opinions") },
    { label: "World", path: getCategoryLink("World") },
    { label: "Media", path: getCategoryLink("Media") },
    { label: "Tech", path: getCategoryLink("Tech") },
    { label: "Business", path: getCategoryLink("Business") },
    { label: "Fashion", path: getCategoryLink("Fashion") },
    { label: "Arts & Entertainments", path: getCategoryLink("Arts & Entertainments") },
    { label: "Food", path: getCategoryLink("Food") },
    { label: "Economy", path: getCategoryLink("Economy") },
    { label: "Finance", path: getCategoryLink("Finance") },
    { label: "Education", path: getCategoryLink("Education") },
    { label: "Health", path: getCategoryLink("Health") },
    { label: "National", path: getCategoryLink("National") },
    { label: "Products", path: "/products" },
    { label: "Press", path: getCategoryLink("Press") },
    { label: "Podcasts", path: getCategoryLink("Podcasts") },
    { label: "Gallery", path: galleryPath },
    { label: "Weather", path: getCategoryLink("Weather") },
  ].sort((a, b) => a.label.localeCompare(b.label, "en", { sensitivity: "base" }));

  const directoryChunk = Math.ceil(allDirectoryItems.length / 4);
  const directoryColumns = [0, 1, 2, 3].map((col) =>
    allDirectoryItems.slice(col * directoryChunk, (col + 1) * directoryChunk)
  );

  /* ================= SIDEBAR MENUS ================= */

  const sidebarDropdownMenus = {
    Homepages: [
      { label: "Main News Edition", path: "/" },
      { label: "Odisha State Desk", path: getCategoryLink("National") },
      { label: "Politics & Policy", path: getCategoryLink("Politics") },
      { label: "Business & Economy", path: getCategoryLink("Business") },
    ],

    Categories: [
      { label: "Odisha", path: getCategoryLink("Odisha") },
      { label: "Local", path: getCategoryLink("Local") },
      { label: "Anugola", path: getCategoryLink("Anugola") },
      { label: "Chhendipada", path: getCategoryLink("Chhendipada") },
      { label: "ରାଶିଫଳ", path: getCategoryLink("ରାଶିଫଳ") },
      { label: "Devotional", path: getCategoryLink("Devotional") },
      { label: "Politics", path: getCategoryLink("Politics") },
      { label: "Crime", path: getCategoryLink("Crime") },
      { label: "Sports", path: getCategoryLink("Sports") },
      { label: "Entertainment", path: getCategoryLink("Entertainment") },
      { label: "Opinions", path: getCategoryLink("Opinions") },
      { label: "World", path: getCategoryLink("World") },
      { label: "Media", path: getCategoryLink("Media") },
      { label: "Tech", path: getCategoryLink("Tech") },
      { label: "Business", path: getCategoryLink("Business") },
      { label: "Fashion", path: getCategoryLink("Fashion") },
      { label: "Gallery", path: galleryPath },
      { label: "Arts & Entertainments", path: getCategoryLink("Arts & Entertainments") },
      { label: "Food", path: getCategoryLink("Food") },
      { label: "Products", path: "/products" },
    ].sort((a, b) => a.label.localeCompare(b.label, "en", { sensitivity: "base" })),

    Shop: [
      { label: "All Store Products", path: "/products" },
      { label: "Featured Products", path: "/products" },
      { label: "Wishlist", path: "/wishlist" },
      { label: "My Cart", path: "/cart" },
    ],

    Account: [
      { label: "My Account Dashboard", path: "/profile" },
      { label: "Sign In", path: "/login" },
      { label: "Create Account", path: "/signup" },
      { label: "My Orders", path: "/profile" },
      { label: "Saved Wishlist", path: "/wishlist" },
    ],
  };

  /* ================= LATEST ARTICLES ================= */

  const latestCategories = [
    "All",
    "Politics",
    "Opinions",
    "World",
    "Media",
  ];

  const latestArticlesByTab = {
    All: [
      {
        id: 1,
        image: latest1,
        title: "The Future of Sustainable Living: Driving Eco-Friendly...",
        time: "2mo",
        comments: 1,
      },
      {
        id: 2,
        image: latest2,
        title: "Smart Homes, Smarter Living: Exploring IoT and AI",
        time: "23d",
        comments: 15,
      },
      {
        id: 3,
        image: latest3,
        title: "How Businesses Are Adapting to E-Commerce and AI...",
        time: "29d",
        comments: 20,
      },
      {
        id: 4,
        image: latest4,
        title: "Technology: Wearables, AR, and AI in the Apparel Industry",
        time: "2mo",
        comments: 5,
      },
    ],

    Politics: [
      {
        id: 5,
        image: latest2,
        title: "Policy Reforms & Governance: Key Legislative Updates...",
        time: "3h",
        comments: 12,
      },
      {
        id: 6,
        image: latest1,
        title: "State Infrastructure Development & Public Welfare Initiatives",
        time: "6h",
        comments: 8,
      },
      {
        id: 7,
        image: latest4,
        title: "Economic Summit Highlights: Regional Trade & Cooperation",
        time: "1d",
        comments: 19,
      },
      {
        id: 8,
        image: latest3,
        title: "Election Commission Announces New Digital Voter Services",
        time: "2d",
        comments: 4,
      },
    ],

    Opinions: [
      {
        id: 9,
        image: latest3,
        title: "Editorial: Why Digital Literacy Is Crucial for Rural Growth",
        time: "5h",
        comments: 9,
      },
      {
        id: 10,
        image: latest4,
        title: "Balancing Rapid Urbanization with Environmental Heritage",
        time: "1d",
        comments: 14,
      },
      {
        id: 11,
        image: latest1,
        title: "The Changing Face of Regional Journalism in the AI Era",
        time: "3d",
        comments: 7,
      },
      {
        id: 12,
        image: latest2,
        title: "Youth Entrepreneurship: Building Scalable Startups in Odisha",
        time: "4d",
        comments: 11,
      },
    ],

    World: [
      {
        id: 13,
        image: latest4,
        title: "Global Climate Accord: Nations Pledge Accelerated Green Goals",
        time: "1h",
        comments: 22,
      },
      {
        id: 14,
        image: latest3,
        title: "International Markets Respond to New Tech Supply Chain Shifts",
        time: "8h",
        comments: 16,
      },
      {
        id: 15,
        image: latest2,
        title: "Breakthroughs in Renewable Energy Storage Across Europe & Asia",
        time: "2d",
        comments: 31,
      },
      {
        id: 16,
        image: latest1,
        title: "Space Exploration Milestones: Upcoming Lunar & Mars Missions",
        time: "5d",
        comments: 18,
      },
    ],

    Media: [
      {
        id: 17,
        image: latest1,
        title: "Streaming Revolution: Regional Cinema Reaches Global Audiences",
        time: "4h",
        comments: 6,
      },
      {
        id: 18,
        image: latest2,
        title: "Podcasts & Audio Storytelling Reshape Daily News Consumption",
        time: "1d",
        comments: 10,
      },
      {
        id: 19,
        image: latest3,
        title: "Behind the Lens: Documentary Filmmakers Spotlight Local Culture",
        time: "3d",
        comments: 13,
      },
      {
        id: 20,
        image: latest4,
        title: "Next-Gen Broadcast Studios Adopt Real-Time Virtual Production",
        time: "6d",
        comments: 9,
      },
    ],
  };

  /* ================= CATEGORY MEGA MENU ================= */

  const categoryMegaMenus = {
    Politics: [
      {
        id: 1,
        image: latest1,
        title: "The Importance of Sleep: Tips for Better Rest and Recovery",
        time: "2h",
        comments: 0,
      },
      {
        id: 2,
        image: latest2,
        title: "The Future of Sustainable Living: Driving Eco-Friendly...",
        time: "12h",
        comments: 1,
      },
      {
        id: 3,
        image: latest3,
        title: "Eco-Tourism: Traveling Responsibly and Sustainably",
        time: "29d",
        comments: 20,
      },
      {
        id: 4,
        image: latest4,
        title: "Tech Tools for your Time Management: Enhancing...",
        time: "3mo",
        comments: 19,
      },
      {
        id: 5,
        image: latest1,
        title: "Potential of Immersive Technologies help your...",
        time: "1yr",
        comments: 45,
      },
    ],

    Opinions: [
      {
        id: 6,
        image: latest2,
        title: "Balancing Work and Wellness: Tech Solutions for Healthy",
        time: "1h",
        comments: 0,
      },
      {
        id: 7,
        image: latest3,
        title: "Business Agility the Digital Age: Leveraging AI and...",
        time: "7d",
        comments: 23,
      },
      {
        id: 8,
        image: latest4,
        title: "A Guide to The Rise of Gourmet Street Food: Trend...",
        time: "6mo",
        comments: 2,
      },
      {
        id: 9,
        image: latest1,
        title: "Top Independent Contractors to Invest in Best of Startups",
        time: "1yr",
        comments: 12,
      },
      {
        id: 10,
        image: latest2,
        title: "The Future of Sustainable Living: Driving Eco-Friendly...",
        time: "2mo",
        comments: 1,
      },
    ],

    World: [
      {
        id: 11,
        image: latest1,
        title: "The Rise of AI-Powered Personal Assistants: How They...",
        time: "1min",
        comments: 2,
      },
      {
        id: 12,
        image: latest2,
        title: "Tech Innovations Reshaping the Retail Landscape: AI...",
        time: "55min",
        comments: 100,
      },
      {
        id: 13,
        image: latest3,
        title: "The Art of Baking: From Classic Bread to Artisan...",
        time: "9d",
        comments: 112,
      },
      {
        id: 14,
        image: latest4,
        title: "Hidden Gems: Underrated Travel Destinations Around...",
        time: "23d",
        comments: 15,
      },
      {
        id: 15,
        image: latest1,
        title: "AI-Powered Financial Planning: How Algorithms...",
        time: "2mo",
        comments: 2,
      },
    ],

    Media: [
      {
        id: 16,
        image: latest3,
        title: "Digital Broadcasting Trends Transforming Live Newsrooms",
        time: "35min",
        comments: 4,
      },
      {
        id: 17,
        image: latest4,
        title: "How Short-Form Video Is Redefining Visual Storytelling",
        time: "6h",
        comments: 19,
      },
      {
        id: 18,
        image: latest1,
        title: "Inside the Evolution of Regional OTT & Documentary Content",
        time: "4d",
        comments: 27,
      },
      {
        id: 19,
        image: latest2,
        title: "Photojournalism in Focus: Capturing Stories That Matter",
        time: "2w",
        comments: 9,
      },
      {
        id: 20,
        image: latest3,
        title: "The Future of Interactive News & Audience Engagement",
        time: "1mo",
        comments: 41,
      },
    ],
  };

  /* ================= MAIN NAVIGATION ================= */

  const navLinks = [
    { label: "Latest", path: getCategoryLink("Latest"), hasDropdown: true },
    { label: "Politics", path: getCategoryLink("Politics"), hasDropdown: true },
    { label: "Opinions", path: getCategoryLink("Opinions"), hasDropdown: true },
    { label: "World", path: getCategoryLink("World"), hasDropdown: true },
    { label: "Media", path: getCategoryLink("Media"), hasDropdown: true },
    { label: "Tech", path: getCategoryLink("Tech"), hasDropdown: false },
    { label: "Business", path: getCategoryLink("Business"), hasDropdown: false },
    { label: "Fashion", path: getCategoryLink("Fashion"), hasDropdown: false },
    { label: "Gallery", path: galleryPath, hasDropdown: false },
    { label: "Arts & Entertainments", path: getCategoryLink("Arts & Entertainments"), hasDropdown: false },
    { label: "Food", path: getCategoryLink("Food"), hasDropdown: false },
    { label: "Products", path: "/products", hasDropdown: false },
  ];

  const mapDbArticleCard = (item, fallbackImg) => ({
    id: item._id || item.id,
    image: resolveNewsImage(item.image, fallbackImg),
    title: item.title,
    time: formatTimeAgo(item),
    comments: Number(item.views) || 0,
    to: getArticleLink(item),
  });

  const getLatestTabCards = (tabName) => {
    const matches = filterNewsByCategory(liveNews, tabName);
    return matches.slice(0, 4).map((item) => mapDbArticleCard(item, latest1));
  };

  const getMegaMenuCards = (categoryKey) => {
    const matches = filterNewsByCategory(liveNews, categoryKey);
    return matches.slice(0, 5).map((item) => mapDbArticleCard(item, latest1));
  };

  /* ================= ARTICLE CARD ================= */

  const ArticleCard = ({ article }) => (
    <Link
      to={article.to || articlePath}
      className="Navbar-card"
      onClick={closeDropdown}
    >
      <div className="Navbar-card-thumb">
        <img src={article.image} alt={article.title} />
      </div>

      <h5 className="Navbar-card-title">
        {article.title}
      </h5>

      <div className="Navbar-card-meta">
        <span>{article.time}</span>
        <span className="Navbar-meta-dot">•</span>
        <span className="Navbar-meta-comments">
          <CommentIcon />
          {article.comments}
        </span>
      </div>
    </Link>
  );

  /* ================= RENDER ================= */

  return (
    <>
      <header
        ref={headerRef}
        className={`Navbar ${isStickyScrolled ? "is-sticky-active" : ""}`}
        onMouseLeave={handleMouseLeave}
      >
        {/* ================= TOP NAVIGATION ================= */}

        <div className="Navbar-top">
          <div className="Navbar-top-inner">

            <button
              type="button"
              className={`Navbar-bank-btn ${
                activeDropdown === "directory" ? "is-active" : ""
              }`}
              aria-label="Open sections directory"
              aria-expanded={activeDropdown === "directory"}
              onMouseEnter={() => handleMouseEnter("directory")}
              onClick={() =>
                setActiveDropdown((prev) =>
                  prev === "directory" ? null : "directory"
                )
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
                    <Link
                      to={item.path}
                      className={`Navbar-link ${
                        isOpen ? "is-active" : ""
                      }`}
                      onClick={closeDropdown}
                    >
                      <span>{item.label}</span>

                      {item.hasDropdown && (
                        <ChevronDownIcon rotated={isOpen} />
                      )}
                    </Link>
                  </div>
                );
              })}

              <button
                type="button"
                className="Navbar-more-btn"
                aria-label="More categories"
                onMouseEnter={() => handleMouseEnter("directory")}
                onClick={() =>
                  setActiveDropdown((prev) =>
                    prev === "directory" ? null : "directory"
                  )
                }
              >
                <MoreDotsIcon />
              </button>

            </nav>
          </div>

          {/* ================= DIRECTORY DROPDOWN ================= */}

          <div
            className={`Navbar-dropdown ${
              activeDropdown === "directory" ? "is-open" : ""
            }`}
            onMouseEnter={() => handleMouseEnter("directory")}
          >
            <div className="Navbar-dropdown-inner Navbar-directory-grid">

              <div className="Navbar-directory-links">

                {directoryColumns.map((col, colIdx) => (
                  <ul className="Navbar-directory-col" key={colIdx}>
                    {col.map((item) => (
                      <li key={item.label}>
                        <Link
                          to={item.path}
                          className="Navbar-directory-link"
                          onClick={closeDropdown}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ))}

              </div>

              <div className="Navbar-newsletter">
                <h4 className="Navbar-newsletter-title">
                  Newsletter
                </h4>

                <form
                  className="Navbar-newsletter-form"
                  onSubmit={handleNewsletterSubmit}
                >
                  <input
                    type="email"
                    placeholder="Your email address.."
                    value={newsletterEmail}
                    onChange={(e) =>
                      setNewsletterEmail(e.target.value)
                    }
                    className="Navbar-newsletter-input"
                    required
                  />

                  <button
                    type="submit"
                    className="Navbar-newsletter-btn"
                  >
                    Subscribe
                  </button>
                </form>

                <p className="Navbar-newsletter-note">
                  {newsletterStatus || "Do not worry, we don't spam!"}
                </p>

                <div className="Navbar-social-row">
                  <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="Navbar-social-icon">
                    <FacebookIcon />
                  </a>

                  <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="Navbar-social-icon">
                    <XSocialIcon />
                  </a>

                  <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="Navbar-social-icon">
                    <InstagramIcon />
                  </a>

                  <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="Navbar-social-icon">
                    <YoutubeIcon />
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* ================= LATEST MEGA MENU ================= */}

          <div
            className={`Navbar-dropdown ${
              activeDropdown === "Latest" ? "is-open" : ""
            }`}
            onMouseEnter={() => handleMouseEnter("Latest")}
          >
            <div className="Navbar-dropdown-inner Navbar-latest-layout">

              <div className="Navbar-latest-tabs">
                {latestCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`Navbar-latest-tab ${
                      latestActiveTab === cat ? "is-active" : ""
                    }`}
                    onMouseEnter={() => setLatestActiveTab(cat)}
                    onClick={() => setLatestActiveTab(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="Navbar-latest-cards">
                {getLatestTabCards(latestActiveTab).map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                  />
                ))}
              </div>

            </div>
          </div>

          {/* ================= CATEGORY MEGA MENUS ================= */}

          {["Politics", "Opinions", "World", "Media"].map(
            (categoryKey) => (
              <div
                key={categoryKey}
                className={`Navbar-dropdown ${
                  activeDropdown === categoryKey ? "is-open" : ""
                }`}
                onMouseEnter={() => handleMouseEnter(categoryKey)}
              >
                <div className="Navbar-dropdown-inner Navbar-five-grid">

                  {getMegaMenuCards(categoryKey).map((article) => (
                    <ArticleCard
                      key={article.id}
                      article={article}
                    />
                  ))}

                </div>
              </div>
            )
          )}

        </div>

        {/* ================= MAIN NAVBAR ROW ================= */}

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

              <Link
                to="/"
                className="Navbar-live-pill Navbar-live-desktop"
                aria-label="Go to Home Page"
              >
                <span className="Navbar-live-dot" aria-hidden="true"></span>
                <span>Live</span>
              </Link>
            </div>

            <div className="Navbar-center">
              <Link
                to="/"
                className="Navbar-logo-link"
                aria-label="RKN Odisha Home"
              >
                <img
                  src={logoImg}
                  alt="RKN Odisha"
                  className="Navbar-logo"
                />
              </Link>
            </div>

            <div className="Navbar-right">

              <Link
                to="/"
                className="Navbar-live-pill Navbar-live-mobile"
                aria-label="Go to Home Page"
              >
                <span className="Navbar-live-dot" aria-hidden="true"></span>
                <span>Live</span>
              </Link>

              <Link
                to="/wishlist"
                className="Navbar-action-btn"
                aria-label="Wishlist"
              >
                <HeartIcon />
                {wishlistCount > 0 && (
                  <span className="Navbar-action-badge">{wishlistCount}</span>
                )}
              </Link>

              <Link
                to="/cart"
                className="Navbar-action-btn"
                aria-label="Shopping Cart"
              >
                <BagIcon />
                {cartCount > 0 && (
                  <span className="Navbar-action-badge">{cartCount}</span>
                )}
              </Link>

              {currentUser ? (
                <Link
                  to="/profile"
                  className="Navbar-user-pill"
                  aria-label="User Profile"
                  title={currentUser.name || currentUser.email}
                >
                  <span className="Navbar-user-avatar">
                    {currentUser.profilePicture ? (
                      <img
                        src={resolveProductImage(currentUser.profilePicture)}
                        alt={currentUser.name || "Profile"}
                      />
                    ) : (
                      String(currentUser.name || currentUser.email || "U").charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className="Navbar-user-name">
                    {String(currentUser.name || "Account").split(" ")[0]}
                  </span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="Navbar-action-btn Navbar-profile-btn"
                  aria-label="User Account"
                >
                  <UserIcon />
                </Link>
              )}

            </div>
          </div>

        </div>
      </header>

      {/* ================= MOBILE SIDEBAR OVERLAY ================= */}

      <div
        className={`Navbar-overlay ${
          isSidebarOpen ? "is-visible" : ""
        }`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* ================= MOBILE SIDEBAR ================= */}

      <aside
        className={`Navbar-sidebar ${
          isSidebarOpen ? "is-open" : ""
        }`}
        aria-label="Mobile and side navigation"
      >

        <div className="Navbar-sidebar-header">

          <Link
            to="/"
            className="Navbar-sidebar-logo-link"
            onClick={closeSidebar}
          >
            <img
              src={logoImg}
              alt="RKN Odisha"
              className="Navbar-sidebar-logo"
            />
          </Link>

          <button
            type="button"
            className="Navbar-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <CloseIcon size={22} />
          </button>

        </div>

        {/* SIDEBAR NAVIGATION */}

        <nav className="Navbar-sidebar-nav" aria-label="Mobile menu">

          <Link
            to="/"
            className="Navbar-sidebar-item"
            onClick={closeSidebar}
          >
            <span>Home</span>
          </Link>

          <Link
            to={getCategoryLink("Latest")}
            className="Navbar-sidebar-item"
            onClick={closeSidebar}
          >
            <span>Latest News</span>
          </Link>

          <Link
            to={getCategoryLink("Trending")}
            className="Navbar-sidebar-item"
            onClick={closeSidebar}
          >
            <span>Trending</span>
          </Link>

          <Link
            to="/gallery"
            className="Navbar-sidebar-item"
            onClick={closeSidebar}
          >
            <span>Gallery</span>
          </Link>

          <Link
            to="/"
            className="Navbar-sidebar-item Navbar-sidebar-item--live"
            onClick={closeSidebar}
          >
            <span className="Navbar-sidebar-live-label">
              <span className="Navbar-live-dot" aria-hidden="true"></span>
              Live
            </span>
          </Link>

          {/* CATEGORIES */}

          <div
            className={`Navbar-sidebar-group ${
              sidebarAccordion === "Categories" ? "is-open" : ""
            }`}
          >
            <button
              type="button"
              className={`Navbar-sidebar-item ${
                sidebarAccordion === "Categories" ? "is-active" : ""
              }`}
              onClick={() => toggleSidebarAccordion("Categories")}
              aria-expanded={sidebarAccordion === "Categories"}
            >
              <span>Categories</span>
              <ChevronLeftIcon
                expanded={sidebarAccordion === "Categories"}
              />
            </button>

            <div
              className={`Navbar-sidebar-collapse ${
                sidebarAccordion === "Categories" ? "is-open" : ""
              }`}
            >
              <div className="Navbar-sidebar-collapse-inner">
                <ul className="Navbar-sidebar-sublist Navbar-sidebar-sublist--grid">
                  {sidebarDropdownMenus.Categories.map((item) => (
                    <li key={`${item.label}-${item.path}`}>
                      <Link to={item.path} onClick={closeSidebar}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* SHOP */}

          <div
            className={`Navbar-sidebar-group ${
              sidebarAccordion === "Shop" ? "is-open" : ""
            }`}
          >
            <button
              type="button"
              className={`Navbar-sidebar-item ${
                sidebarAccordion === "Shop" ? "is-active" : ""
              }`}
              onClick={() => toggleSidebarAccordion("Shop")}
              aria-expanded={sidebarAccordion === "Shop"}
            >
              <span>Shop</span>
              <ChevronLeftIcon
                expanded={sidebarAccordion === "Shop"}
              />
            </button>

            <div
              className={`Navbar-sidebar-collapse ${
                sidebarAccordion === "Shop" ? "is-open" : ""
              }`}
            >
              <div className="Navbar-sidebar-collapse-inner">
                <ul className="Navbar-sidebar-sublist">
                  {sidebarDropdownMenus.Shop.map((item) => (
                    <li key={`${item.label}-${item.path}`}>
                      <Link to={item.path} onClick={closeSidebar}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <Link
            to="/cart"
            className="Navbar-sidebar-item"
            onClick={closeSidebar}
          >
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="Navbar-sidebar-badge">{cartCount}</span>
            )}
          </Link>

        </nav>

        {/* AUTH BUTTONS */}

        <div className="Navbar-sidebar-auth">
          <Link
            to="/login"
            className="Navbar-sidebar-auth-btn Navbar-sidebar-auth-btn--primary"
            onClick={closeSidebar}
          >
            Sign In
          </Link>

          <Link
            to="/signup"
            className="Navbar-sidebar-auth-btn Navbar-sidebar-auth-btn--outline"
            onClick={closeSidebar}
          >
            Create Account
          </Link>
        </div>

        {/* SOCIAL LINKS */}

        <div className="Navbar-sidebar-socials">
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="Navbar-sidebar-social is-facebook"
          >
            <FacebookIcon size={15} />
          </a>

          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="Navbar-sidebar-social is-instagram"
          >
            <InstagramIcon size={16} />
          </a>

          <a
            href="https://wa.me/918260485027"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="Navbar-sidebar-social is-whatsapp"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm0 18.15c-1.49 0-2.94-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c.01 4.54-3.69 8.23-8.22 8.23zm4.51-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.17 1.73 2.65 4.2 3.71.59.25 1.05.4 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.12-.22-.19-.47-.31z" />
            </svg>
          </a>

          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X"
            className="Navbar-sidebar-social is-x"
          >
            <XSocialIcon size={14} />
          </a>

          <a
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
            className="Navbar-sidebar-social is-youtube"
          >
            <YoutubeIcon size={17} />
          </a>
        </div>

      </aside>
    </>
  );
};

export default Navbar;