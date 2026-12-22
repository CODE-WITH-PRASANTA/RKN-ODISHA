import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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

import {
  getCartMap,
  getWishlistIds,
  subscribeShopStore,
  toggleWishlistId,
  updateCartQtyInStore,
} from "../../utils/shopStore";

import "./Products.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "https://pub-ca88a684069d4094b5da71b608770188.r2.dev").replace(/\/+$/, "");
const PER_PAGE = 6;

const COVER_PALETTES = [
  { c1: "#f6e9d4", c2: "#e8cfa6", ink: "#b8561a" },
  { c1: "#1d4f9c", c2: "#0d2d66", ink: "#ffffff" },
  { c1: "#e63946", c2: "#9d1420", ink: "#ffffff" },
  { c1: "#2fb6a5", c2: "#16796d", ink: "#ffffff" },
  { c1: "#3a2a6b", c2: "#1d1340", ink: "#f4d58d" },
];

const toProductSlug = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const resolveImageUrl = (url = "") => {
  const clean = String(url || "").trim();
  if (!clean) return "";
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i.test(clean)) {
    return clean.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i, `${R2_PUBLIC_URL}/uploads/`);
  }
  if (clean.startsWith("http") || clean.startsWith("data:") || clean.startsWith("blob:")) {
    return clean;
  }
  return `${R2_PUBLIC_URL}${clean.startsWith("/") ? "" : "/"}${clean}`;
};

const normalizeProduct = (p, idx = 0) => {
  const mrp = Math.max(0, Number(p?.price) || 0);
  const discount = Math.min(100, Math.max(0, Number(p?.discount) || 0));
  const salePrice = discount > 0 ? Math.round(mrp * (1 - discount / 100)) : mrp;
  const rawImg =
    (Array.isArray(p?.images) && p.images.find(Boolean)) || p?.image || "";
  const palette = COVER_PALETTES[idx % COVER_PALETTES.length];
  const parsedRating = Number(p?.rating);

  return {
    id: String(p?.id || p?._id || `prod-${idx}`),
    title: String(p?.title || "Untitled Product").trim(),
    author: String(p?.brandName || p?.category || "RKN Store").trim(),
    category: String(p?.category || "").trim(),
    price: salePrice,
    mrp,
    discount,
    stock: Math.max(0, Number(p?.stock) || 0),
    rating: Number.isFinite(parsedRating) && parsedRating >= 0 ? Math.min(5, parsedRating) : 0,
    image: resolveImageUrl(rawImg),
    c1: palette.c1,
    c2: palette.c2,
    ink: palette.ink,
  };
};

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

const getDiscount = (item) => {
  if (Number.isFinite(item?.discount)) return item.discount;
  if (!item?.mrp || item.mrp <= item.price) return 0;
  return Math.round(((item.mrp - item.price) / item.mrp) * 100);
};

const formatPrice = (value) => `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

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
        aria-label={`Sort products. Current: ${selected.label}`}
      >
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
        <div className="Products-sort-menu-head">Sort products by</div>

        <ul
          className="Products-sort-list"
          id="Products-sort-list"
          role="listbox"
          aria-label="Sort options"
        >
          {SORT_OPTIONS.map((opt, index) => {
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
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [priceRanges, setPriceRanges] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("popularity");
  const [page, setPage] = useState(1);

  const [wishlist, setWishlist] = useState(getWishlistIds);
  const [cartMap, setCartMap] = useState(getCartMap);

  useEffect(() => {
    return subscribeShopStore(() => {
      setWishlist(getWishlistIds());
      setCartMap(getCartMap());
    });
  }, []);

  const [filterOpen, setFilterOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    category: true,
    price: true,
    rating: true,
  });

  const gridTopRef = useRef(null);
  const hasMounted = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetch(`${API_BASE}/products`)
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch(`${API_BASE}/product-categories?status=Active`)
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ])
      .then(([prodList, catList]) => {
        if (!active) return;
        const activeProducts = (Array.isArray(prodList) ? prodList : [])
          .filter((p) => p && p.status !== "Inactive")
          .map((p, idx) => normalizeProduct(p, idx));
        setProducts(activeProducts);
        setDbCategories(Array.isArray(catList) ? catList : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  /* ---------- Categories with at least 1 active product ---------- */
  const availableCategories = useMemo(() => {
    const counts = {};
    for (const p of products) {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    }

    const ordered = [];
    const seen = new Set();

    for (const c of dbCategories) {
      const name = String(c?.name || "").trim();
      if (name && (counts[name] || 0) >= 1 && !seen.has(name)) {
        seen.add(name);
        ordered.push({ name, count: counts[name] });
      }
    }

    for (const [name, count] of Object.entries(counts)) {
      if (count >= 1 && !seen.has(name)) {
        seen.add(name);
        ordered.push({ name, count });
      }
    }

    return ordered;
  }, [products, dbCategories]);

  /* ---------- Filtering + sorting ---------- */
  const filteredBooks = useMemo(() => {
    const activeRanges = PRICE_RANGES.filter((r) =>
      priceRanges.includes(r.id)
    );

    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((book) => {
      if (
        q &&
        !`${book.title} ${book.author} ${book.category}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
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
        break;
    }
    return sorted;
  }, [products, searchQuery, categories, priceRanges, minRating, sortBy]);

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
    setSearchQuery("");
    setCategories([]);
    setPriceRanges([]);
    setMinRating(0);
    setSortBy("popularity");
    setPage(1);
  };

  const toggleGroup = (key) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleWishlist = (id) => {
    toggleWishlistId(id);
  };

  const updateCartQty = (id, delta, maxStock = 0) => {
    updateCartQtyInStore(id, delta, maxStock);
  };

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
              Filter Products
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
              {availableCategories.length > 0 ? (
                availableCategories.map((cat) => (
                  <label key={cat.name} className="Products-check">
                    <input
                      type="checkbox"
                      checked={categories.includes(cat.name)}
                      onChange={() => toggleInList(setCategories, cat.name)}
                    />
                    <span className="Products-check-box" aria-hidden="true">
                      <FiCheck size={12} />
                    </span>
                    <span className="Products-check-label">
                      {cat.name} ({cat.count})
                    </span>
                  </label>
                ))
              ) : (
                <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                  {loading ? "Loading categories..." : "No categories with products"}
                </p>
              )}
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
            Show {totalBooks} {totalBooks === 1 ? "product" : "products"}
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

            <div className="Products-toolbar-right">
              <div className="Products-searchBox">
                <FiSearch size={15} className="Products-searchBox-icon" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="Products-searchBox-input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="Products-searchBox-clear"
                    onClick={() => {
                      setSearchQuery("");
                      setPage(1);
                    }}
                    aria-label="Clear search"
                  >
                    <FiX size={14} />
                  </button>
                )}
              </div>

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
                const cartQty = Number(cartMap[book.id]) || 0;
                const inCart = cartQty > 0;

                return (
                  <article
                    className="Products-card"
                    key={book.id}
                    style={{ "--i": index, cursor: "pointer" }}
                    onClick={() => navigate(`/product/${toProductSlug(book.title) || book.id}`)}
                  >
                    <div className="Products-card-media">
                      {discount > 0 && (
                        <span className="Products-badge">{discount}% OFF</span>
                      )}

                      <button
                        type="button"
                        className={`Products-wish ${
                          inWishlist ? "is-active" : ""
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(book.id);
                        }}
                        aria-pressed={inWishlist}
                        aria-label={
                          inWishlist
                            ? `Remove ${book.title} from wishlist`
                            : `Add ${book.title} to wishlist`
                        }
                      >
                        {inWishlist ? <FaHeart /> : <FaRegHeart />}
                      </button>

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
                      <div className="Products-card-meta">
                        {book.category && (
                          <span className="Products-card-cat">{book.category}</span>
                        )}
                        <span
                          className={`Products-card-stock ${
                            book.stock === 0 ? "is-out" : book.stock <= 5 ? "is-low" : ""
                          }`}
                        >
                          {book.stock === 0
                            ? "Out of Stock"
                            : book.stock <= 5
                              ? `Only ${book.stock} left`
                              : "In Stock"}
                        </span>
                      </div>

                      <h3 className="Products-card-title" title={book.title}>
                        {book.title}
                      </h3>

                      <p className="Products-card-author">By {book.author}</p>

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
                        {discount > 0 && book.mrp > book.price && (
                          <>
                            <span className="Products-price-old">
                              {formatPrice(book.mrp)}
                            </span>
                            <span className="Products-price-save">
                              Save {formatPrice(book.mrp - book.price)}
                            </span>
                          </>
                        )}
                      </div>

                      {inCart ? (
                        <div
                          className="Products-cart-counter"
                          onClick={(e) => e.stopPropagation()}
                          aria-label="Cart quantity"
                        >
                          <button
                            type="button"
                            onClick={() => updateCartQty(book.id, -1, book.stock)}
                            aria-label={`Decrease quantity for ${book.title}`}
                          >
                            <FiMinus size={15} />
                          </button>
                          <span>{cartQty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(book.id, 1, book.stock)}
                            disabled={book.stock > 0 && cartQty >= book.stock}
                            aria-label={`Increase quantity for ${book.title}`}
                          >
                            <FiPlus size={15} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="Products-cart-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateCartQty(book.id, 1, book.stock);
                          }}
                        >
                          <FiShoppingCart size={15} />
                          Add to Cart
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : loading ? (
            <div className="Products-empty">
              <h3>Loading products...</h3>
              <p>Fetching latest products from the store.</p>
            </div>
          ) : (
            <div className="Products-empty">
              <span className="Products-empty-icon">
                <FiSearch size={30} />
              </span>
              <h3>No products match your filters</h3>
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