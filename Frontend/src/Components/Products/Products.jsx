import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FiFilter,
  FiShoppingCart,
  FiRefreshCw,
  FiMinus,
  FiPlus,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiX,
  FiCheck,
  FiSearch,
  FiTrendingUp,
  FiArrowUp,
  FiArrowDown,
  FiStar,
  FiPercent,
} from "react-icons/fi";
import {
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaHeart,
  FaRegHeart,
} from "react-icons/fa";

import "./Products.css";

/* =========================================================
   DATA  (replace with your API data later)
   `image` is optional: add image: "url" to show a real cover.
========================================================= */

const PER_PAGE = 6;

const CATEGORIES = [
  "Fiction",
  "Non-Fiction",
  "Self Help",
  "Educational",
  "Spiritual",
];

const PRICE_RANGES = [
  { id: "under-200", label: "Under ₹200", test: (p) => p < 200 },
  { id: "200-400", label: "₹200 – ₹400", test: (p) => p >= 200 && p < 400 },
  { id: "400-600", label: "₹400 – ₹600", test: (p) => p >= 400 && p <= 600 },
  { id: "above-600", label: "Above ₹600", test: (p) => p > 600 },
];

const RATING_OPTIONS = [5, 4, 3];

const SORT_OPTIONS = [
  { value: "popularity", label: "Popularity", icon: FiTrendingUp },
  { value: "price-low", label: "Price: Low to High", icon: FiArrowUp },
  { value: "price-high", label: "Price: High to Low", icon: FiArrowDown },
  { value: "rating", label: "Top Rated", icon: FiStar },
  { value: "discount", label: "Biggest Discount", icon: FiPercent },
];

const BOOKS = [
  { id: 1, title: "Atomic Habits", author: "James Clear", category: "Self Help", price: 399, mrp: 499, rating: 4.8, c1: "#f6e9d4", c2: "#e8cfa6", ink: "#b8561a" },
  { id: 2, title: "Think Like a Monk", author: "Jay Shetty", category: "Self Help", price: 339, mrp: 399, rating: 4.7, c1: "#1d4f9c", c2: "#0d2d66", ink: "#ffffff" },
  { id: 3, title: "The Psychology of Money", author: "Morgan Housel", category: "Non-Fiction", price: 299, mrp: 399, rating: 4.9, c1: "#ffffff", c2: "#e9efe9", ink: "#1f6b3a" },
  { id: 4, title: "Deep Work", author: "Cal Newport", category: "Self Help", price: 329, mrp: 399, rating: 4.6, c1: "#ffd93b", c2: "#f2b705", ink: "#1b1b1b" },
  { id: 5, title: "Ikigai", author: "Héctor García", category: "Self Help", price: 349, mrp: 449, rating: 4.8, c1: "#a8dcf2", c2: "#6cb9de", ink: "#16384d" },
  { id: 6, title: "The 7 Habits of Highly Effective People", author: "Stephen R. Covey", category: "Self Help", price: 399, mrp: 499, rating: 4.7, c1: "#2457a6", c2: "#133468", ink: "#ffffff" },
  { id: 7, title: "The Alchemist", author: "Paulo Coelho", category: "Fiction", price: 189, mrp: 250, rating: 4.6, c1: "#f0a93b", c2: "#c9731a", ink: "#3b1d05" },
  { id: 8, title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", category: "Non-Fiction", price: 249, mrp: 350, rating: 4.7, c1: "#6b2fa0", c2: "#3e1766", ink: "#ffe27a" },
  { id: 9, title: "Bhagavad Gita As It Is", author: "A.C. Bhaktivedanta", category: "Spiritual", price: 299, mrp: 399, rating: 4.9, c1: "#e8641a", c2: "#a83a05", ink: "#fff3d6" },
  { id: 10, title: "Wings of Fire", author: "A.P.J. Abdul Kalam", category: "Non-Fiction", price: 179, mrp: 250, rating: 4.8, c1: "#e63946", c2: "#9d1420", ink: "#ffffff" },
  { id: 11, title: "The Power of Now", author: "Eckhart Tolle", category: "Spiritual", price: 279, mrp: 350, rating: 4.5, c1: "#2fb6a5", c2: "#16796d", ink: "#ffffff" },
  { id: 12, title: "Sapiens", author: "Yuval Noah Harari", category: "Non-Fiction", price: 449, mrp: 599, rating: 4.7, c1: "#f3f3f3", c2: "#d6d6d6", ink: "#c0281d" },
  { id: 13, title: "The Monk Who Sold His Ferrari", author: "Robin Sharma", category: "Fiction", price: 199, mrp: 275, rating: 4.5, c1: "#c7332b", c2: "#7d130e", ink: "#ffe9b0" },
  { id: 14, title: "Autobiography of a Yogi", author: "P. Yogananda", category: "Spiritual", price: 259, mrp: 350, rating: 4.8, c1: "#0e3b43", c2: "#082328", ink: "#f2c57c" },
  { id: 15, title: "Zero to One", author: "Peter Thiel", category: "Educational", price: 379, mrp: 499, rating: 4.5, c1: "#ffffff", c2: "#e8e8e8", ink: "#111111" },
  { id: 16, title: "Ego Is the Enemy", author: "Ryan Holiday", category: "Self Help", price: 289, mrp: 399, rating: 4.4, c1: "#2b2b2b", c2: "#0f0f0f", ink: "#ffffff" },
  { id: 17, title: "The Kite Runner", author: "Khaled Hosseini", category: "Fiction", price: 299, mrp: 399, rating: 4.7, c1: "#f6b36b", c2: "#e07a2f", ink: "#3a1604" },
  { id: 18, title: "Malgudi Days", author: "R.K. Narayan", category: "Fiction", price: 149, mrp: 199, rating: 4.6, c1: "#7fb069", c2: "#46723a", ink: "#fffbe6" },
  { id: 19, title: "Thinking, Fast and Slow", author: "Daniel Kahneman", category: "Educational", price: 429, mrp: 599, rating: 4.6, c1: "#f8f1e5", c2: "#e2d4b8", ink: "#1a3d8f" },
  { id: 20, title: "Grit", author: "Angela Duckworth", category: "Self Help", price: 349, mrp: 450, rating: 4.5, c1: "#ff7a59", c2: "#d94a2a", ink: "#ffffff" },
  { id: 21, title: "The Immortals of Meluha", author: "Amish", category: "Fiction", price: 229, mrp: 299, rating: 4.4, c1: "#3a2a6b", c2: "#1d1340", ink: "#f4d58d" },
  { id: 22, title: "Gitanjali", author: "Rabindranath Tagore", category: "Spiritual", price: 129, mrp: 180, rating: 4.6, c1: "#f1e0b8", c2: "#d9b97a", ink: "#5a3a12" },
  { id: 23, title: "India After Gandhi", author: "Ramachandra Guha", category: "Educational", price: 699, mrp: 899, rating: 4.7, c1: "#d9822b", c2: "#9b5410", ink: "#ffffff" },
  { id: 24, title: "The Book Thief", author: "Markus Zusak", category: "Fiction", price: 349, mrp: 450, rating: 4.8, c1: "#444b57", c2: "#222831", ink: "#ffffff" },
];

const getDiscount = (book) =>
  Math.round(((book.mrp - book.price) / book.mrp) * 100);

const formatPrice = (value) => `₹${value.toLocaleString("en-IN")}`;

/* Builds [1, "…", 4, 5, 6, "…", 12] style page lists */
const getPageItems = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);

  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push("start-ellipsis");
  for (let i = start; i <= end; i += 1) items.push(i);
  if (end < total - 1) items.push("end-ellipsis");
  items.push(total);

  return items;
};

/* =========================================================
   SMALL COMPONENTS
========================================================= */

const Stars = ({ rating }) => (
  <span className="Products-stars" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((n) => {
      if (rating >= n) return <FaStar key={n} />;
      if (rating >= n - 0.5) return <FaStarHalfAlt key={n} />;
      return <FaRegStar key={n} />;
    })}
  </span>
);

const FilterGroup = ({ title, isOpen, onToggle, children }) => (
  <div className={`Products-filter-group ${isOpen ? "is-open" : ""}`}>
    <button
      type="button"
      className="Products-filter-title"
      onClick={onToggle}
      aria-expanded={isOpen}
    >
      <span>{title}</span>
      {isOpen ? <FiMinus size={16} /> : <FiPlus size={16} />}
    </button>

    <div className="Products-filter-body">
      <div className="Products-filter-body-inner">{children}</div>
    </div>
  </div>
);

/* ---------------------------------------------------------
   Premium custom dropdown for sorting
   - animated open/close, icons, check mark on selected
   - keyboard: Arrow keys, Home/End, Enter/Space, Esc, Tab
   - click outside closes, bottom sheet on phones
--------------------------------------------------------- */
const SortDropdown = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const wrapRef = useRef(null);
  const triggerRef = useRef(null);

  const selectedIndex = Math.max(
    0,
    SORT_OPTIONS.findIndex((opt) => opt.value === value)
  );
  const selected = SORT_OPTIONS[selectedIndex];
  const SelectedIcon = selected.icon;

  const openMenu = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const closeMenu = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const choose = (opt) => {
    onChange(opt.value);
    closeMenu();
  };

  // Close when clicking / tapping outside
  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [open]);

  const handleKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    const last = SORT_OPTIONS.length - 1;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => (i <= 0 ? last : i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(SORT_OPTIONS[activeIndex]);
        break;
      case "Escape":
        e.preventDefault();
        closeMenu();
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div className={`Products-sort ${open ? "is-open" : ""}`} ref={wrapRef}>
      <button
        type="button"
        ref={triggerRef}
        className="Products-sort-trigger"
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="Products-sort-list"
        aria-activedescendant={
          open ? `Products-sort-option-${activeIndex}` : undefined
        }
        aria-label={`Sort books. Current: ${selected.label}`}
      >
        <span className="Products-sort-trigger-icon">
          <SelectedIcon size={14} />
        </span>
        <span className="Products-sort-trigger-label">Sort by:</span>
        <span className="Products-sort-trigger-value">{selected.label}</span>
        <FiChevronDown size={16} className="Products-sort-chevron" />
      </button>

      {open && (
        <div
          className="Products-sort-backdrop"
          onClick={() => closeMenu(false)}
          aria-hidden="true"
        />
      )}

      <div className="Products-sort-menu" aria-hidden={!open}>
        <div className="Products-sort-menu-head">Sort books by</div>

        <ul
          className="Products-sort-list"
          id="Products-sort-list"
          role="listbox"
          aria-label="Sort options"
        >
          {SORT_OPTIONS.map((opt, index) => {
            const Icon = opt.icon;
            const isSelected = opt.value === value;
            const isActive = index === activeIndex;

            return (
              <li
                key={opt.value}
                id={`Products-sort-option-${index}`}
                role="option"
                aria-selected={isSelected}
                className={`Products-sort-option ${
                  isSelected ? "is-selected" : ""
                } ${isActive ? "is-active" : ""}`}
                style={{ "--i": index }}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(opt)}
              >
                <span className="Products-sort-option-icon">
                  <Icon size={14} />
                </span>
                <span className="Products-sort-option-text">{opt.label}</span>
                <FiCheck size={16} className="Products-sort-option-check" />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

const Products = () => {
  const [categories, setCategories] = useState([]);
  const [priceRanges, setPriceRanges] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popularity");
  const [page, setPage] = useState(1);

  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);

  const [filterOpen, setFilterOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    category: true,
    price: true,
    rating: true,
  });

  const gridTopRef = useRef(null);
  const hasMounted = useRef(false);

  /* ---------- Filtering + sorting ---------- */
  const filteredBooks = useMemo(() => {
    const activeRanges = PRICE_RANGES.filter((r) =>
      priceRanges.includes(r.id)
    );

    const list = BOOKS.filter((book) => {
      if (categories.length && !categories.includes(book.category)) {
        return false;
      }
      if (activeRanges.length && !activeRanges.some((r) => r.test(book.price))) {
        return false;
      }
      if (minRating && Math.round(book.rating) < minRating) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-low":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        sorted.sort((a, b) => getDiscount(b) - getDiscount(a));
        break;
      default:
        break; // popularity = original order
    }
    return sorted;
  }, [categories, priceRanges, minRating, sortBy]);

  /* ---------- Pagination ---------- */
  const totalBooks = filteredBooks.length;
  const totalPages = Math.max(1, Math.ceil(totalBooks / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PER_PAGE;
  const visibleBooks = filteredBooks.slice(startIndex, startIndex + PER_PAGE);

  const showingFrom = totalBooks === 0 ? 0 : startIndex + 1;
  const showingTo = startIndex + visibleBooks.length;

  const activeFilterCount =
    categories.length + priceRanges.length + (minRating ? 1 : 0);

  /* ---------- Handlers ---------- */
  const toggleInList = (setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
    setPage(1);
  };

  const handleRating = (value) => {
    setMinRating((prev) => (prev === value ? 0 : value));
    setPage(1);
  };

  const handleSort = (value) => {
    setSortBy(value);
    setPage(1);
  };

  const resetFilters = () => {
    setCategories([]);
    setPriceRanges([]);
    setMinRating(0);
    setSortBy("popularity");
    setPage(1);
  };

  const toggleGroup = (key) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleWishlist = (id) =>
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );

  const toggleCart = (id) =>
    setCart((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );

  const goToPage = (target) => {
    if (target < 1 || target > totalPages || target === currentPage) return;
    setPage(target);
  };

  /* ---------- Scroll to top of grid when page changes ---------- */
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentPage]);

  /* ---------- Mobile filter drawer: lock scroll, Esc, auto-close ---------- */
  useEffect(() => {
    if (!filterOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    const desktopQuery = window.matchMedia("(min-width: 901px)");
    const handleDesktop = (e) => {
      if (e.matches) setFilterOpen(false);
    };
    desktopQuery.addEventListener("change", handleDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleDesktop);
    };
  }, [filterOpen]);

  /* ---------- Render ---------- */
  return (
    <section className="Products">
      {/* PAGE HEADER */}
      <header className="Products-header">
        <nav className="Products-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span className="Products-breadcrumb-sep">›</span>
          <span className="Products-breadcrumb-current">Products</span>
        </nav>

        <h1 className="Products-title">Books &amp; E-Books</h1>
        <p className="Products-subtitle">
          Discover bestselling books and e-books picked by RKN Odisha.
        </p>
      </header>

      <div className="Products-layout">
        {/* MOBILE OVERLAY */}
        {filterOpen && (
          <div
            className="Products-overlay"
            onClick={() => setFilterOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* ================= SIDEBAR ================= */}
        <aside
          className={`Products-sidebar ${filterOpen ? "is-open" : ""}`}
          aria-label="Filter books"
        >
          <div className="Products-sidebar-head">
            <span className="Products-sidebar-head-title">
              <FiFilter size={18} />
              Filter Books
            </span>

            <button
              type="button"
              className="Products-sidebar-close"
              onClick={() => setFilterOpen(false)}
              aria-label="Close filters"
            >
              <FiX size={18} />
            </button>
          </div>

          <div className="Products-sidebar-card">
            {/* CATEGORY */}
            <FilterGroup
              title="Category"
              isOpen={openGroups.category}
              onToggle={() => toggleGroup("category")}
            >
              {CATEGORIES.map((cat) => (
                <label key={cat} className="Products-check">
                  <input
                    type="checkbox"
                    checked={categories.includes(cat)}
                    onChange={() => toggleInList(setCategories, cat)}
                  />
                  <span className="Products-check-box" aria-hidden="true">
                    <FiCheck size={12} />
                  </span>
                  <span className="Products-check-label">{cat}</span>
                </label>
              ))}
            </FilterGroup>

            {/* PRICE RANGE */}
            <FilterGroup
              title="Price Range"
              isOpen={openGroups.price}
              onToggle={() => toggleGroup("price")}
            >
              {PRICE_RANGES.map((range) => (
                <label key={range.id} className="Products-check">
                  <input
                    type="checkbox"
                    checked={priceRanges.includes(range.id)}
                    onChange={() => toggleInList(setPriceRanges, range.id)}
                  />
                  <span className="Products-check-box" aria-hidden="true">
                    <FiCheck size={12} />
                  </span>
                  <span className="Products-check-label">{range.label}</span>
                </label>
              ))}
            </FilterGroup>

            {/* RATING */}
            <FilterGroup
              title="Rating"
              isOpen={openGroups.rating}
              onToggle={() => toggleGroup("rating")}
            >
              {RATING_OPTIONS.map((value) => (
                <label key={value} className="Products-check">
                  <input
                    type="checkbox"
                    checked={minRating === value}
                    onChange={() => handleRating(value)}
                  />
                  <span className="Products-check-box" aria-hidden="true">
                    <FiCheck size={12} />
                  </span>
                  <span className="Products-check-label Products-check-rating">
                    <Stars rating={value} />
                    <em>&amp; Up</em>
                  </span>
                </label>
              ))}
            </FilterGroup>

            <button
              type="button"
              className="Products-reset-btn"
              onClick={resetFilters}
            >
              <FiRefreshCw size={16} />
              Reset Filter
            </button>
          </div>

          <button
            type="button"
            className="Products-apply-btn"
            onClick={() => setFilterOpen(false)}
          >
            Show {totalBooks} {totalBooks === 1 ? "book" : "books"}
          </button>
        </aside>

        {/* ================= MAIN ================= */}
        <div className="Products-main">
          {/* TOOLBAR */}
          <div className="Products-toolbar" ref={gridTopRef}>
            <button
              type="button"
              className="Products-filter-toggle"
              onClick={() => setFilterOpen(true)}
            >
              <FiFilter size={16} />
              Filters
              {activeFilterCount > 0 && (
                <span className="Products-filter-count">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <p className="Products-results" aria-live="polite">
              {totalBooks === 0
                ? "No books found"
                : `Showing ${showingFrom}–${showingTo} of ${totalBooks} books`}
            </p>

            <div className="Products-toolbar-right">
              <span className="Products-cart-chip" title="Items in cart">
                <FiShoppingCart size={15} />
                <b>{cart.length}</b>
              </span>

              <SortDropdown value={sortBy} onChange={handleSort} />
            </div>
          </div>

          {/* GRID */}
          {visibleBooks.length > 0 ? (
            <div
              className="Products-grid"
              key={`${currentPage}-${sortBy}-${totalBooks}`}
            >
              {visibleBooks.map((book, index) => {
                const discount = getDiscount(book);
                const inWishlist = wishlist.includes(book.id);
                const inCart = cart.includes(book.id);

                return (
                  <article
                    className="Products-card"
                    key={book.id}
                    style={{ "--i": index }}
                  >
                    <div className="Products-card-media">
                      <span className="Products-badge">{discount}% OFF</span>

                      <button
                        type="button"
                        className={`Products-wish ${
                          inWishlist ? "is-active" : ""
                        }`}
                        onClick={() => toggleWishlist(book.id)}
                        aria-pressed={inWishlist}
                        aria-label={
                          inWishlist
                            ? `Remove ${book.title} from wishlist`
                            : `Add ${book.title} to wishlist`
                        }
                      >
                        {inWishlist ? <FaHeart /> : <FaRegHeart />}
                      </button>

                      <div className="Products-shelf" aria-hidden="true" />

                      {book.image ? (
                        <img
                          src={book.image}
                          alt={book.title}
                          className="Products-cover-img"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className="Products-cover"
                          style={{
                            "--cover-1": book.c1,
                            "--cover-2": book.c2,
                            "--cover-ink": book.ink,
                          }}
                          role="img"
                          aria-label={`${book.title} by ${book.author}`}
                        >
                          <span className="Products-cover-title">
                            {book.title}
                          </span>
                          <span className="Products-cover-author">
                            {book.author}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="Products-card-body">
                      <h3 className="Products-card-title" title={book.title}>
                        {book.title}
                      </h3>

                      <p className="Products-card-author">{book.author}</p>

                      <div className="Products-rating">
                        <Stars rating={book.rating} />
                        <span className="Products-rating-value">
                          ({book.rating.toFixed(1)})
                        </span>
                      </div>

                      <div className="Products-price">
                        <span className="Products-price-now">
                          {formatPrice(book.price)}
                        </span>
                        <span className="Products-price-old">
                          {formatPrice(book.mrp)}
                        </span>
                      </div>

                      <button
                        type="button"
                        className={`Products-cart-btn ${
                          inCart ? "is-added" : ""
                        }`}
                        onClick={() => toggleCart(book.id)}
                      >
                        {inCart ? (
                          <>
                            <FiCheck size={15} />
                            Added
                          </>
                        ) : (
                          <>
                            <FiShoppingCart size={15} />
                            Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="Products-empty">
              <span className="Products-empty-icon">
                <FiSearch size={30} />
              </span>
              <h3>No books match your filters</h3>
              <p>Try removing a filter or resetting everything.</p>
              <button
                type="button"
                className="Products-reset-btn Products-empty-btn"
                onClick={resetFilters}
              >
                <FiRefreshCw size={16} />
                Reset Filter
              </button>
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <nav className="Products-pagination" aria-label="Pagination">
              <button
                type="button"
                className="Products-page-btn Products-page-nav"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <FiChevronLeft size={16} />
                <span className="Products-page-nav-text">Prev</span>
              </button>

              <div className="Products-page-list">
                {getPageItems(currentPage, totalPages).map((item) =>
                  typeof item === "string" ? (
                    <span key={item} className="Products-page-ellipsis">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      className={`Products-page-btn ${
                        item === currentPage ? "is-active" : ""
                      }`}
                      onClick={() => goToPage(item)}
                      aria-label={`Page ${item}`}
                      aria-current={item === currentPage ? "page" : undefined}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                className="Products-page-btn Products-page-nav"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <span className="Products-page-nav-text">Next</span>
                <FiChevronRight size={16} />
              </button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
};

export default Products;