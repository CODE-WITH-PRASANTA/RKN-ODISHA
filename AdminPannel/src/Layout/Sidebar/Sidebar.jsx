import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  FiGrid,
  FiFileText,
  FiList,
  FiEdit3,
  FiCheckCircle,
  FiFile,
  FiClock,
  FiStar,
  FiArchive,
  FiTrash2,
  FiZap,
  FiImage,
  FiCamera,
  FiUser,
  FiMessageSquare,
  FiMonitor,
  FiPlusSquare,
  FiBookOpen,
  FiPackage,
  FiLayers,
  FiShoppingCart,
  FiHelpCircle,
  FiBarChart2,
  FiShield,
  FiUserPlus,
  FiLock,
  FiSettings,
  FiChevronDown,
  FiX,
} from "react-icons/fi";

import logo from "../../assets/logo.png";
import "./Sidebar.css";

const menuItems = [
  { type: "section", text: "Main Menu" },
  {
    text: "Dashboard",
    path: "/",
    icon: <FiGrid size={20} />,
  },

  { type: "section", text: "Content" },
  {
    type: "dropdown",
    text: "News Management",
    icon: <FiFileText size={20} />,
    children: [
      { text: "All News", path: "/news", icon: <FiList size={16} /> },
      { text: "Add New News", path: "/news/add", icon: <FiEdit3 size={16} /> },
      {
        text: "Published News",
        path: "/news/published",
        icon: <FiCheckCircle size={16} />,
      },
      { text: "Draft News", path: "/news/draft", icon: <FiFile size={16} /> },
      {
        text: "Scheduled News",
        path: "/news/scheduled",
        icon: <FiClock size={16} />,
      },
      {
        text: "Featured News",
        path: "/news/featured",
        icon: <FiStar size={16} />,
      },
      {
        text: "Comments",
        path: "/news/comments",
        icon: <FiMessageSquare size={16} />,
      },
      {
        text: "Archived News",
        path: "/news/archived",
        icon: <FiArchive size={16} />,
      },
      { text: "Trash", path: "/news/trash", icon: <FiTrash2 size={16} /> },
    ],
  },
  {
    text: "Breaking News",
    path: "/breaking-news",
    icon: <FiZap size={20} />,
  },
  {
    text: "Media Library",
    path: "/media-library",
    icon: <FiImage size={20} />,
  },
  {
    text: "Gallery",
    path: "/gallery",
    icon: <FiCamera size={20} />,
  },
  {
    text: "Author & Reporters",
    path: "/authors-reporters",
    icon: <FiUser size={20} />,
  },

  { type: "section", text: "Business" },
  {
    type: "dropdown",
    text: "Advertisements",
    icon: <FiMonitor size={20} />,
    children: [
      {
        text: "All Advertisements",
        path: "/advertisements",
        icon: <FiList size={16} />,
      },
      {
        text: "Add Advertisement",
        path: "/advertisements/add",
        icon: <FiPlusSquare size={16} />,
      },
    ],
  },
  {
    type: "dropdown",
    text: "Product Management",
    icon: <FiBookOpen size={20} />,
    children: [
      {
        text: "All Products",
        path: "/products",
        icon: <FiPackage size={16} />,
      },
      {
        text: "Add New Product",
        path: "/products/add",
        icon: <FiPlusSquare size={16} />,
      },
      {
        text: "Product Categories",
        path: "/products/categories",
        icon: <FiLayers size={16} />,
      },
      {
        text: "Product Reviews",
        path: "/products/reviews",
        icon: <FiMessageSquare size={16} />,
      },
      {
        text: "Orders",
        path: "/products/orders",
        icon: <FiShoppingCart size={16} />,
      },
      {
        text: "Enquiries",
        path: "/products/enquiries",
        icon: <FiHelpCircle size={16} />,
      },
    ],
  },

  { type: "section", text: "Website" },
  {
    text: "Analytics",
    path: "/analytics",
    icon: <FiBarChart2 size={20} />,
  },

  { type: "section", text: "Administration" },
  {
    type: "dropdown",
    text: "Admin Users",
    icon: <FiShield size={20} />,
    children: [
      {
        text: "All Admin Users",
        path: "/admin-users",
        icon: <FiUser size={16} />,
      },
      {
        text: "Add Admin User",
        path: "/admin-users/add",
        icon: <FiUserPlus size={16} />,
      },
      {
        text: "Roles & Permissions",
        path: "/admin-users/roles",
        icon: <FiLock size={16} />,
      },
    ],
  },
  {
    text: "Website Settings",
    path: "/website-settings",
    icon: <FiSettings size={20} />,
  },
];

const isPathActive = (pathname, path) =>
  pathname === path || pathname.startsWith(path + "/");

const Sidebar = ({ isCollapsed, isMobileOpen, onClose }) => {
  const location = useLocation();

  const matchedDropdown = useMemo(() => {
    const active = menuItems.find(
      (item) =>
        item.type === "dropdown" &&
        item.children?.some((child) =>
          isPathActive(location.pathname, child.path)
        )
    );
    return active?.text || "";
  }, [location.pathname]);

  const [manualDropdown, setManualDropdown] = useState({
    path: null,
    name: "",
  });

  const openDropdown =
    manualDropdown.path === location.pathname
      ? manualDropdown.name
      : matchedDropdown;

  const showText = !isCollapsed || isMobileOpen;

  const handleNavClick = () => {
    if (isMobileOpen && onClose) onClose();
  };

  const handleDropdownToggle = (text) => {
    if (isCollapsed && !isMobileOpen) return;
    setManualDropdown((prev) => {
      const current =
        prev.path === location.pathname ? prev.name : matchedDropdown;
      return {
        path: location.pathname,
        name: current === text ? "" : text,
      };
    });
  };

  const isChildActive = (children) =>
    children?.some((child) => isPathActive(location.pathname, child.path));

  return (
    <aside
      className={`Sidebar ${isCollapsed ? "collapsed" : ""} ${
        isMobileOpen ? "mobile-open" : ""
      }`}
    >
      <div className="Sidebar-sheen" />

      {/* LOGO */}
      <div className="Sidebar-logo">
        <div className="Sidebar-logo-iconWrap">
          <img
            src={logo}
            alt="RKN ODISHA logo"
            className="Sidebar-logo-img"
          />
        </div>

        {showText && (
          <div className="Sidebar-logo-text-group">
            <span className="Sidebar-logo-text">RKN ODISHA</span>
            <span className="Sidebar-logo-tagline">News Admin Panel</span>
          </div>
        )}

        {isMobileOpen && (
          <button
            type="button"
            className="Sidebar-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <FiX size={20} />
          </button>
        )}
      </div>

      {/* NAVIGATION */}
      <nav className="Sidebar-nav">
        {menuItems.map((item, index) => {
          // SECTION LABEL
          if (item.type === "section") {
            return showText ? (
              <span key={`section-${index}`} className="Sidebar-section-label">
                {item.text}
              </span>
            ) : (
              <span
                key={`section-${index}`}
                className="Sidebar-section-divider"
              />
            );
          }

          // DROPDOWN MENU
          if (item.type === "dropdown") {
            const isOpen = showText && openDropdown === item.text;
            const isActive = isChildActive(item.children);

            return (
              <div
                key={item.text}
                className={`Sidebar-dropdown-wrapper ${
                  isOpen ? "is-open" : ""
                }`}
              >
                <button
                  type="button"
                  className={`Sidebar-link Sidebar-dropdown-toggle ${
                    isActive ? "active" : ""
                  }`}
                  onClick={() => handleDropdownToggle(item.text)}
                  title={!showText ? item.text : undefined}
                  aria-expanded={isOpen}
                >
                  <span className="Sidebar-icon">{item.icon}</span>

                  {showText && (
                    <>
                      <span className="Sidebar-text">{item.text}</span>
                      <FiChevronDown
                        size={16}
                        className={`Sidebar-chevron ${isOpen ? "rotated" : ""}`}
                      />
                    </>
                  )}
                </button>

                {/* SUBMENU (always rendered so it can animate smoothly) */}
                {showText && (
                  <div
                    className="Sidebar-submenu-wrap"
                    aria-hidden={!isOpen}
                  >
                    <div className="Sidebar-submenu">
                      <div className="Sidebar-submenu-inner">
                        {item.children.map((child, i) => (
                          <NavLink
                            key={child.path}
                            to={child.path}
                            end
                            tabIndex={isOpen ? 0 : -1}
                            onClick={handleNavClick}
                            style={{ "--i": i }}
                            className={({ isActive }) =>
                              `Sidebar-submenu-link ${isActive ? "active" : ""}`
                            }
                          >
                            {child.icon}
                            <span>{child.text}</span>
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }

          // NORMAL MENU
          return (
            <NavLink
              key={item.text}
              to={item.path}
              end={item.path === "/"}
              title={!showText ? item.text : undefined}
              onClick={handleNavClick}
              className={({ isActive }) =>
                `Sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="Sidebar-icon">{item.icon}</span>
              {showText && <span className="Sidebar-text">{item.text}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* FOOTER */}
      {showText && (
        <div className="Sidebar-footer">
          <span className="Sidebar-footer-brand">RKN ODISHA</span>
          <span className="Sidebar-footer-copy">© 2026 All rights reserved</span>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;