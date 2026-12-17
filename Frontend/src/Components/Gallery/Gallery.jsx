import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  FiGrid,
  FiImage,
  FiVideo,
  FiStar,
  FiAward,
  FiGlobe,
  FiCamera,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import "./Gallery.css";

import { resolveNewsImage } from "../../utils/newsStore";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const ITEMS_PER_PAGE = 12;

const formatDisplayDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

// Builds [1, "...", 4, 5, 6, "...", 10] style page lists
const getPageNumbers = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  if (current > 3) pages.push("start-dots");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push("end-dots");
  pages.push(total);
  return pages;
};

const Gallery = () => {
  const [galleryData, setGalleryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const sectionRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadGallery = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/gallery?status=Active`);
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        const rows = Array.isArray(json?.data) ? json.data : [];
        setGalleryData(
          rows.map((item) => ({
            id: item._id || item.id,
            title: item.title || "Gallery Image",
            description: item.description || "",
            category: String(item.category || "others").toLowerCase(),
            image: resolveNewsImage(item.image, ""),
            date: formatDisplayDate(item.createdAt),
          }))
        );
      } catch {
        if (active) setGalleryData([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadGallery();
    return () => {
      active = false;
    };
  }, []);

  const tabs = useMemo(() => {
    const seen = new Set();
    const dynamic = [];
    galleryData.forEach((item) => {
      const raw = String(item.category || "").trim();
      const key = raw.toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      dynamic.push({
        id: key,
        label: raw.replace(/\b\w/g, (ch) => ch.toUpperCase()),
        icon: <FiImage />,
      });
    });
    return [{ id: "all", label: "All", icon: <FiGrid /> }, ...dynamic];
  }, [galleryData]);

  const filteredItems = useMemo(
    () =>
      activeTab === "all"
        ? galleryData
        : galleryData.filter((item) => item.category === activeTab),
    [activeTab, galleryData]
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));

  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="Gallery" ref={sectionRef}>
      {/* Breadcrumb Bar */}
      <div className="Gallery-breadcrumb-bar">
        <div className="Gallery-container">
          <nav className="Gallery-breadcrumb" aria-label="Breadcrumb">
            <a href="/" className="Gallery-breadcrumb-link">
              Home
            </a>
            <span className="Gallery-breadcrumb-separator" aria-hidden="true">›</span>
            <span className="Gallery-breadcrumb-current">Gallery</span>
          </nav>
        </div>
      </div>

      <div className="Gallery-container">
        {/* Editorial Hero Header */}
        <header className="Gallery-hero">
          <div className="Gallery-hero-main">
            <span className="Gallery-eyebrow">RKN ODISHA • PHOTO GALLERY</span>
            <h1 className="Gallery-hero-heading">
              Visual <span className="Gallery-hero-accent">Gallery</span>
            </h1>
          </div>
          <div className="Gallery-hero-meta">
            <div className="Gallery-hero-count">
              <strong>{filteredItems.length}</strong>
              <span>{filteredItems.length === 1 ? "Photo" : "Photos"}</span>
            </div>
          </div>
        </header>

        {/* Tabs */}
        <div className="Gallery-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`Gallery-tab ${activeTab === tab.id ? "Gallery-tab-active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="Gallery-tab-icon">{tab.icon}</span>
              <span className="Gallery-tab-label">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="Gallery-grid">
          {loading ? (
            <p className="Gallery-empty">Loading gallery...</p>
          ) : currentItems.length > 0 ? (
            currentItems.map((item) => (
              <div className="Gallery-card" key={item.id}>
                <img
                  src={item.image}
                  alt={item.title}
                  className="Gallery-card-image"
                  loading="lazy"
                />
                <div className="Gallery-card-overlay">
                  <div className="Gallery-card-title">
                    <FiCamera className="Gallery-card-title-icon" />
                    <span className="Gallery-card-title-text">{item.title}</span>
                  </div>
                  <div className="Gallery-card-date">
                    <FiCalendar className="Gallery-card-date-icon" />
                    <span>{item.date}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="Gallery-empty">No items found.</p>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="Gallery-pagination">
            <span className="Gallery-pagination-line" />

            <div className="Gallery-pagination-controls">
              <button
                type="button"
                className="Gallery-button Gallery-button-nav"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <FiChevronLeft />
                <span className="Gallery-button-text">Prev</span>
              </button>

              <div className="Gallery-pagination-numbers">
                {getPageNumbers(currentPage, totalPages).map((page) =>
                  typeof page === "number" ? (
                    <button
                      key={page}
                      type="button"
                      className={`Gallery-page ${currentPage === page ? "Gallery-page-active" : ""}`}
                      onClick={() => goToPage(page)}
                    >
                      {page}
                    </button>
                  ) : (
                    <span key={page} className="Gallery-page-dots">
                      …
                    </span>
                  )
                )}
              </div>

              <button
                type="button"
                className="Gallery-button Gallery-button-nav"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <span className="Gallery-button-text">Next</span>
                <FiChevronRight />
              </button>
            </div>

            <span className="Gallery-pagination-line" />
          </div>
        )}
      </div>
    </section>
  );
};

export default Gallery;