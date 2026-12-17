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

import image1 from "../../assets/post-1.webp";
import image2 from "../../assets/post-2.webp";
import image3 from "../../assets/post-3.webp";
import image4 from "../../assets/post-full.webp";
import image5 from "../../assets/post-1.webp";
import image6 from "../../assets/post-2.webp";
import image7 from "../../assets/post-3.webp";
import image8 from "../../assets/post-1.webp";
import image9 from "../../assets/post-2.webp";
import image10 from "../../assets/post-3.webp";
import image11 from "../../assets/post-1.webp";
import image12 from "../../assets/post-2.webp";

const ITEMS_PER_PAGE = 12;
const TOTAL_ITEMS = 36; // increase to get more pages

const tabs = [
  { id: "all", label: "All", icon: <FiGrid /> },
  { id: "events", label: "Events", icon: <FiImage /> },
  { id: "news", label: "News Events", icon: <FiVideo /> },
  { id: "cultural", label: "Cultural", icon: <FiImage /> },
  { id: "special", label: "Special Coverage", icon: <FiStar /> },
  { id: "awards", label: "Awards", icon: <FiAward /> },
  { id: "others", label: "Others", icon: <FiGlobe /> },
];

const baseItems = [
  { title: "Puri Jagannath Temple", category: "cultural", image: image1 },
  { title: "Public Rally in Odisha", category: "events", image: image2 },
  { title: "CM's Public Meeting", category: "news", image: image3 },
  { title: "Odissi Dance Festival", category: "cultural", image: image4 },
  { title: "Puri Beach View", category: "others", image: image5 },
  { title: "India Wins Match", category: "special", image: image6 },
  { title: "Digital India Summit", category: "events", image: image7 },
  { title: "Nature's Beauty", category: "others", image: image8 },
  { title: "Excellence Awards Night", category: "awards", image: image9 },
  { title: "Press Conference", category: "news", image: image10 },
  { title: "Rath Yatra Special", category: "special", image: image11 },
  { title: "Cultural Evening", category: "cultural", image: image12 },
];

const formatDate = (offsetDays) => {
  const d = new Date(2024, 11, 10); // Dec 10, 2024
  d.setDate(d.getDate() - offsetDays);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

// Repeat the images to build a bigger list
const galleryData = Array.from({ length: TOTAL_ITEMS }, (_, i) => ({
  ...baseItems[i % baseItems.length],
  id: i + 1,
  date: formatDate(i * 2),
}));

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
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const sectionRef = useRef(null);

  const filteredItems = useMemo(
    () =>
      activeTab === "all"
        ? galleryData
        : galleryData.filter((item) => item.category === activeTab),
    [activeTab]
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
      <div className="Gallery-container">
        {/* Header */}
        <div className="Gallery-header">
          <nav className="Gallery-breadcrumb" aria-label="Breadcrumb">
            <a href="/" className="Gallery-breadcrumb-link">
              Home
            </a>
            <span className="Gallery-breadcrumb-separator">›</span>
            <span className="Gallery-breadcrumb-current">Gallery</span>
          </nav>

        
          <p className="Gallery-subtitle">
            Explore moments, events and stories captured by RKN Odisha.
          </p>
        </div>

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
          {currentItems.length > 0 ? (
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