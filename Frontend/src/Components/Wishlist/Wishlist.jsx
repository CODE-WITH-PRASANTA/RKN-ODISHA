import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiChevronRight,
  FiHeart,
  FiHome,
  FiPackage,
  FiShoppingBag,
  FiShoppingCart,
  FiTrash2,
} from "react-icons/fi";
import {
  clearWishlist,
  getWishlistIds,
  normalizeStoreProduct,
  subscribeShopStore,
  toggleWishlistId,
  updateCartQtyInStore,
} from "../../utils/shopStore";
import "./Wishlist.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const formatINR = (amount) => `₹${(Number(amount) || 0).toLocaleString("en-IN")}`;

const Wishlist = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState(getWishlistIds);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API_BASE}/products`)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [])
      .then((list) => {
        if (!active) return;
        const normalized = (Array.isArray(list) ? list : [])
          .filter((p) => p && p.status !== "Inactive")
          .map((p, idx) => normalizeStoreProduct(p, idx));
        setProducts(normalized);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return subscribeShopStore(() => {
      setWishlistIds(getWishlistIds());
    });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const wishlistItems = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const handleRemove = (item) => {
    toggleWishlistId(item.id);
    setToast(`${item.title} removed from wishlist`);
  };

  const handleClear = () => {
    if (!wishlistItems.length) return;
    clearWishlist();
    setToast("Wishlist cleared");
  };

  return (
    <section className="Wishlist">
      <div className="Wishlist-container">
        <header className="Wishlist-header">
          <div className="Wishlist-titleGroup">
            <span className="Wishlist-iconBox" aria-hidden="true">
              <FiHeart size={24} />
            </span>
            <div>
              <h1>My Wishlist</h1>
              <p>
                {loading
                  ? "Loading saved items..."
                  : `${wishlistItems.length} saved ${wishlistItems.length === 1 ? "product" : "products"}`}
              </p>
            </div>
          </div>

          <div className="Wishlist-headerRight">
            <nav className="Wishlist-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">
                <FiHome size={13} />
                <span>Home</span>
              </Link>
              <FiChevronRight size={13} />
              <strong>Wishlist</strong>
            </nav>

            {wishlistItems.length > 0 && (
              <button
                type="button"
                className="Wishlist-clearBtn"
                onClick={handleClear}
              >
                <FiTrash2 size={15} />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </header>

        {loading ? (
          <div className="Wishlist-state">
            <div className="Wishlist-spinner" />
            <p>Loading your wishlist...</p>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="Wishlist-state">
            <span className="Wishlist-emptyIcon" aria-hidden="true">
              <FiHeart size={34} />
            </span>
            <h2>Your wishlist is empty</h2>
            <p>Save your favorite products here to revisit or move them to your cart anytime.</p>
            <button
              type="button"
              className="Wishlist-ctaBtn"
              onClick={() => navigate("/products")}
            >
              <FiShoppingBag size={16} />
              <span>Browse Products</span>
            </button>
          </div>
        ) : (
          <div className="Wishlist-grid">
            {wishlistItems.map((item) => (
                <article
                  key={item.id}
                  className="Wishlist-card"
                  onClick={() => navigate(`/product/${item.slug}`)}
                >
                  <div className="Wishlist-media">
                    {item.discount > 0 && (
                      <span className="Wishlist-badge">{item.discount}% OFF</span>
                    )}
                    <button
                      type="button"
                      className="Wishlist-removeIcon"
                      aria-label={`Remove ${item.title} from wishlist`}
                      title="Remove from wishlist"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(item);
                      }}
                    >
                      <FiTrash2 size={15} />
                    </button>

                    {item.image ? (
                      <img src={item.image} alt={item.title} loading="lazy" />
                    ) : (
                      <div className="Wishlist-noImg">
                        <FiPackage size={32} />
                      </div>
                    )}
                  </div>

                  <div className="Wishlist-body">
                    <div className="Wishlist-meta">
                      {item.category && <span className="Wishlist-cat">{item.category}</span>}
                      <span
                        className={`Wishlist-stock ${
                          item.stock === 0 ? "is-out" : item.stock <= 5 ? "is-low" : ""
                        }`}
                      >
                        {item.stock === 0
                          ? "Out of Stock"
                          : item.stock <= 5
                            ? `Only ${item.stock} left`
                            : "In Stock"}
                      </span>
                    </div>

                    <h3 title={item.title}>{item.title}</h3>
                    <p className="Wishlist-brand">By {item.brandName}</p>

                    <div className="Wishlist-price">
                      <strong>{formatINR(item.price)}</strong>
                      {item.discount > 0 && item.mrp > item.price && (
                        <>
                          <span className="Wishlist-mrp">{formatINR(item.mrp)}</span>
                          <span className="Wishlist-save">Save {formatINR(item.mrp - item.price)}</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      className="Wishlist-cartBtn"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateCartQtyInStore(item.id, 1, item.stock);
                        toggleWishlistId(item.id);
                        setToast(`${item.title} moved to cart`);
                      }}
                    >
                      <FiShoppingCart size={15} />
                      <span>Move to Cart</span>
                    </button>
                  </div>
                </article>
            ))}
          </div>
        )}

        {wishlistItems.length > 0 && (
          <div className="Wishlist-footerBar">
            <Link to="/products" className="Wishlist-backLink">
              <FiArrowLeft size={15} />
              <span>Continue Shopping</span>
            </Link>
            <Link to="/cart" className="Wishlist-goCartBtn">
              <FiShoppingCart size={15} />
              <span>Go to Cart</span>
            </Link>
          </div>
        )}
      </div>

      {toast && (
        <div className="Wishlist-toast" role="status">
          {toast}
        </div>
      )}
    </section>
  );
};

export default Wishlist;
