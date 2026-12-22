import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiFileText,
  FiHome,
  FiMinus,
  FiPackage,
  FiPlus,
  FiShield,
  FiShoppingBag,
  FiShoppingCart,
  FiTag,
} from "react-icons/fi";
import { FaHeart, FaRegHeart, FaRegStar, FaStar, FaStarHalfAlt } from "react-icons/fa";
import {
  getCartMap,
  getWishlistIds,
  subscribeShopStore,
  toggleWishlistId,
  updateCartQtyInStore,
} from "../../utils/shopStore";
import "./ProductDetail.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "https://pub-ca88a684069d4094b5da71b608770188.r2.dev").replace(/\/+$/, "");

const toProductSlug = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const resolveUrl = (url = "") => {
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

const formatPrice = (value) => `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

const Stars = ({ rating = 0 }) => (
  <span className="ProductDetail-stars" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((n) => {
      if (rating >= n) return <FaStar key={n} />;
      if (rating >= n - 0.5) return <FaStarHalfAlt key={n} />;
      return <FaRegStar key={n} />;
    })}
  </span>
);

const ProductDetail = () => {
  const { slug, id } = useParams();
  const lookupKey = slug || id || "";
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    name: "",
    email: "",
    rating: 5,
    title: "",
    comment: "",
  });
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState({ type: "", text: "" });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isGalleryPaused, setIsGalleryPaused] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  const [wishlist, setWishlist] = useState(getWishlistIds);
  const [cartMap, setCartMap] = useState(getCartMap);

  useEffect(() => {
    return subscribeShopStore(() => {
      setWishlist(getWishlistIds());
      setCartMap(getCartMap());
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [lookupKey]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setActiveImageIdx(0);
    setQty(1);

    Promise.all([
      fetch(`${API_BASE}/products/${encodeURIComponent(lookupKey)}`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`${API_BASE}/products`)
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch(`${API_BASE}/product-reviews/product/${encodeURIComponent(lookupKey)}`)
        .then((r) => (r.ok ? r.json() : { data: [] }))
        .catch(() => ({ data: [] })),
    ])
      .then(([prod, allList, revRes]) => {
        if (!active) return;
        if (!prod || !prod.id) {
          setProduct(null);
          setReviews([]);
          setNotFound(true);
          return;
        }
        setProduct(prod);
        setReviews(Array.isArray(revRes?.data) ? revRes.data : []);

        const list = Array.isArray(allList) ? allList : [];
        const rel = list
          .filter(
            (item) =>
              item &&
              item.status !== "Inactive" &&
              String(item.id || item._id) !== String(prod.id || prod._id) &&
              (!prod.category || item.category === prod.category)
          )
          .slice(0, 4);
        setRelated(rel);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lookupKey]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const rawList =
      Array.isArray(product.images) && product.images.length
        ? product.images
        : product.image
          ? [product.image]
          : [];
    return rawList.map(resolveUrl).filter(Boolean);
  }, [product]);

  useEffect(() => {
    if (gallery.length <= 1 || isGalleryPaused) return undefined;
    const timer = setInterval(() => {
      setActiveImageIdx((prev) => (prev + 1) % gallery.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [gallery.length, isGalleryPaused]);

  const mrp = Math.max(0, Number(product?.price) || 0);
  const discount = Math.min(100, Math.max(0, Number(product?.discount) || 0));
  const salePrice = discount > 0 ? Math.round(mrp * (1 - discount / 100)) : mrp;
  const stock = Math.max(0, Number(product?.stock) || 0);
  const avgRating = reviews.length
    ? Number(
        (
          reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          reviews.length
        ).toFixed(1)
      )
    : 0;
  const rating = avgRating;
  const pid = String(product?.id || product?._id || lookupKey || "");
  const inWishlist = wishlist.includes(pid);
  const cartQty = Number(cartMap[pid]) || 0;
  const inCart = cartQty > 0;
  const policyUrl = resolveUrl(product?.returnPolicy || "");
  const isPolicyLink = /^https?:\/\//i.test(policyUrl);
  const isPolicyPdf = /\.pdf($|\?)/i.test(policyUrl);

  const toggleWishlist = () => {
    toggleWishlistId(pid);
  };

  const addToCart = (redirectToCart = false) => {
    const delta = Number(cartMap[pid]) > 0 ? 0 : qty || 1;
    if (delta > 0) updateCartQtyInStore(pid, delta, stock);
    if (redirectToCart) navigate("/cart");
  };

  const updateCartQty = (delta) => {
    updateCartQtyInStore(pid, delta, stock);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.name.trim()) {
      return setReviewFeedback({ type: "error", text: "Please enter your name." });
    }
    if (!reviewForm.comment.trim()) {
      return setReviewFeedback({ type: "error", text: "Please write your review." });
    }

    setReviewBusy(true);
    setReviewFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`${API_BASE}/product-reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: pid,
          productSlug: lookupKey,
          name: reviewForm.name.trim(),
          email: reviewForm.email.trim(),
          rating: reviewForm.rating,
          title: reviewForm.title.trim(),
          comment: reviewForm.comment.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Could not submit review");
      }
      setReviewForm({ name: "", email: "", rating: 5, title: "", comment: "" });
      setReviewFeedback({
        type: "success",
        text: "Thank you for your review!",
      });
    } catch (err) {
      setReviewFeedback({
        type: "error",
        text: err?.message || "Failed to submit review. Please try again.",
      });
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <section className="ProductDetail">
        <div className="ProductDetail-container">
          <div className="ProductDetail-stateCard">
            <div className="ProductDetail-spinner" />
            <p>Loading product details...</p>
          </div>
        </div>
      </section>
    );
  }

  if (notFound || !product) {
    return (
      <section className="ProductDetail">
        <div className="ProductDetail-container">
          <div className="ProductDetail-stateCard">
            <h2>Product Not Found</h2>
            <p>The product you are looking for may have been removed or is unavailable.</p>
            <Link to="/products" className="ProductDetail-backBtn">
              <FiArrowLeft size={16} /> Back to Products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const mainImage = gallery[activeImageIdx] || gallery[0] || "";
  const tags = Array.isArray(product.tags) ? product.tags.filter(Boolean) : [];

  return (
    <section className="ProductDetail">
      <div className="ProductDetail-container">
        {/* Top Navigation Bar */}
        <div className="ProductDetail-topBar">
          <nav className="ProductDetail-breadcrumb" aria-label="Breadcrumb">
            <Link to="/" aria-label="Home">
              <FiHome size={13} />
              <span>Home</span>
            </Link>
            <FiChevronRight size={13} className="ProductDetail-sep" />
            <Link to="/products">Product</Link>
            <FiChevronRight size={13} className="ProductDetail-sep" />
            <strong>{product.title}</strong>
          </nav>

          <button
            type="button"
            className="ProductDetail-backPill"
            onClick={() => navigate("/products")}
            aria-label="Back to Products"
            title="Back to Products"
          >
            <FiArrowLeft size={16} />
          </button>
        </div>

        {/* Main Showcase Card */}
        <div className="ProductDetail-card">
          {/* Left: Auto-Sliding Full-Image Gallery */}
          <div className="ProductDetail-gallery">
            <div
              className="ProductDetail-stage"
              onMouseEnter={() => setIsGalleryPaused(true)}
              onMouseLeave={() => setIsGalleryPaused(false)}
            >
              {discount > 0 && (
                <span className="ProductDetail-discountBadge">{discount}% OFF</span>
              )}

              <button
                type="button"
                className={`ProductDetail-wishBtn ${inWishlist ? "is-active" : ""}`}
                onClick={toggleWishlist}
                aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
              >
                {inWishlist ? <FaHeart size={18} /> : <FaRegHeart size={18} />}
              </button>

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="ProductDetail-navBtn is-prev"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    aria-label="Previous image"
                  >
                    <FiChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className="ProductDetail-navBtn is-next"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev + 1) % gallery.length)
                    }
                    aria-label="Next image"
                  >
                    <FiChevronRight size={20} />
                  </button>
                </>
              )}

              {mainImage ? (
                <img
                  key={mainImage}
                  src={mainImage}
                  alt={product.title}
                  className="ProductDetail-mainImg"
                />
              ) : (
                <div className="ProductDetail-noImg">
                  <FiPackage size={44} />
                  <span>{product.title}</span>
                </div>
              )}

              {gallery.length > 1 && (
                <div className="ProductDetail-dots" role="tablist" aria-label="Product images">
                  {gallery.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={idx === activeImageIdx ? "is-active" : ""}
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`Show image ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Info & Actions */}
          <div className="ProductDetail-info">
            <div className="ProductDetail-topMeta">
              {product.category && (
                <span className="ProductDetail-catPill">{product.category}</span>
              )}
              <span
                className={`ProductDetail-stockPill ${
                  stock === 0 ? "is-out" : stock <= 5 ? "is-low" : ""
                }`}
              >
                {stock === 0
                  ? "Out of Stock"
                  : stock <= 5
                    ? `Only ${stock} left in stock`
                    : `In Stock (${stock} available)`}
              </span>
            </div>

            <h1 className="ProductDetail-title">{product.title}</h1>

            <p className="ProductDetail-brand">
              Brand: <strong>{product.brandName || "RKN Store"}</strong>
            </p>

            <div className="ProductDetail-ratingRow">
              <Stars rating={rating} />
              <span>
                {reviews.length > 0
                  ? `${rating.toFixed(1)} (${reviews.length} ${reviews.length === 1 ? "Review" : "Reviews"})`
                  : "0.0 (No reviews yet)"}
              </span>
            </div>

            <div className="ProductDetail-priceBox">
              <span className="ProductDetail-priceNow">{formatPrice(salePrice)}</span>
              {discount > 0 && mrp > salePrice && (
                <>
                  <span className="ProductDetail-priceOld">{formatPrice(mrp)}</span>
                  <span className="ProductDetail-savePill">
                    You Save {formatPrice(mrp - salePrice)} ({discount}%)
                  </span>
                </>
              )}
            </div>

            {/* Quantity & CTA */}
            <div className="ProductDetail-actions">
              {inCart ? (
                <div className="ProductDetail-cartCounter" aria-label="Cart quantity">
                  <button
                    type="button"
                    onClick={() => updateCartQty(-1)}
                    aria-label="Decrease cart quantity"
                  >
                    <FiMinus size={16} />
                  </button>
                  <span>{cartQty}</span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(1)}
                    disabled={stock > 0 && cartQty >= stock}
                    aria-label="Increase cart quantity"
                  >
                    <FiPlus size={16} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="ProductDetail-cartBtn"
                  onClick={() => addToCart(false)}
                >
                  <FiShoppingCart size={17} /> Add to Cart
                </button>
              )}

              <button
                type="button"
                className="ProductDetail-buyBtn"
                onClick={() => addToCart(true)}
              >
                <FiShoppingBag size={17} /> Buy Now
              </button>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="ProductDetail-tags">
                <span className="ProductDetail-tagsLabel">
                  <FiTag size={14} /> Tags:
                </span>
                {tags.map((tag) => (
                  <span key={tag} className="ProductDetail-tagChip">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Return & Policy */}
            {product.returnPolicy && (
              <div className="ProductDetail-policyCard">
                <div className="ProductDetail-policyHead">
                  <FiShield size={18} />
                  <div>
                    <strong>Return &amp; Policy</strong>
                    <p>
                      {isPolicyLink
                        ? isPolicyPdf
                          ? "Official Return & Policy PDF document attached"
                          : "Official Return & Policy document attached"
                        : product.returnPolicy}
                    </p>
                  </div>
                </div>
                {isPolicyLink && (
                  <a
                    href={policyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ProductDetail-policyBtn"
                  >
                    <FiFileText size={15} />
                    {isPolicyPdf ? "View Policy PDF" : "View Policy Image"}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Description & Specifications Tabs */}
        <div className="ProductDetail-detailsCard">
          <div className="ProductDetail-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "description"}
              className={activeTab === "description" ? "is-active" : ""}
              onClick={() => setActiveTab("description")}
            >
              Product Description
            </button>
            {product.specs && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "specs"}
                className={activeTab === "specs" ? "is-active" : ""}
                onClick={() => setActiveTab("specs")}
              >
                Specifications
              </button>
            )}
          </div>

          <div className="ProductDetail-tabPanel">
            {activeTab === "description" ? (
              product.description ? (
                <div
                  className="ProductDetail-richText"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              ) : (
                <p className="ProductDetail-muted">No description available.</p>
              )
            ) : (
              <div className="ProductDetail-specsText">{product.specs}</div>
            )}
          </div>
        </div>

        {/* Customer Reviews & Write Review */}
        <div className="ProductDetail-reviewsSection" id="reviews">
          <div className="ProductDetail-reviewsGrid">
            {/* Published Reviews List */}
            <div className="ProductDetail-reviewsListCard">
              <div className="ProductDetail-reviewsHead">
                <div>
                  <h2>Customer Reviews</h2>
                  <p>
                    {reviews.length === 0
                      ? "No published reviews yet"
                      : `${reviews.length} verified ${reviews.length === 1 ? "review" : "reviews"}`}
                  </p>
                </div>
                <div className="ProductDetail-scoreBadge">
                  <strong>{rating.toFixed(1)}</strong>
                  <Stars rating={rating} />
                </div>
              </div>

              {reviews.length > 0 ? (
                <div className="ProductDetail-reviewsList">
                  {reviews.map((rev) => {
                    const revDate = rev.createdAt
                      ? new Date(rev.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "2-digit",
                          year: "numeric",
                        })
                      : "";
                    return (
                      <article key={rev.id || rev._id} className="ProductDetail-reviewItem">
                        <div className="ProductDetail-reviewTop">
                          <div className="ProductDetail-reviewer">
                            <span className="ProductDetail-reviewerAvatar">
                              {String(rev.name || "U").charAt(0).toUpperCase()}
                            </span>
                            <div>
                              <strong>{rev.name}</strong>
                              {revDate && <small>{revDate}</small>}
                            </div>
                          </div>
                          <Stars rating={Number(rev.rating) || 5} />
                        </div>
                        {rev.title && <h4 className="ProductDetail-reviewTitle">{rev.title}</h4>}
                        <p className="ProductDetail-reviewText">{rev.comment}</p>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="ProductDetail-reviewsEmpty">
                  <p>Be the first to review <strong>{product.title}</strong>.</p>
                </div>
              )}
            </div>

            {/* Write a Review Form */}
            <form className="ProductDetail-reviewFormCard" onSubmit={handleReviewSubmit} noValidate>
              <h3>Write a Review</h3>
              <p className="ProductDetail-reviewSub">
                Share your experience with {product.title}.
              </p>

              <div className="ProductDetail-starPicker">
                <span>Your Rating *</span>
                <div className="ProductDetail-starBtns" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={star <= reviewForm.rating ? "is-filled" : ""}
                      onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    >
                      {star <= reviewForm.rating ? <FaStar size={20} /> : <FaRegStar size={20} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ProductDetail-formRow">
                <label>
                  <span>Your Name *</span>
                  <input
                    type="text"
                    placeholder="Enter your name..."
                    value={reviewForm.name}
                    onChange={(e) => {
                      setReviewForm((f) => ({ ...f, name: e.target.value }));
                      setReviewFeedback({ type: "", text: "" });
                    }}
                  />
                </label>
                <label>
                  <span>Email</span>
                  <input
                    type="email"
                    placeholder="Enter email..."
                    value={reviewForm.email}
                    onChange={(e) => setReviewForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </label>
              </div>

              <label className="ProductDetail-formLabel">
                <span>Review Title</span>
                <input
                  type="text"
                  placeholder="Summarize your review..."
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                />
              </label>

              <label className="ProductDetail-formLabel">
                <span>Your Review *</span>
                <textarea
                  rows={4}
                  placeholder="Write what you liked or disliked..."
                  value={reviewForm.comment}
                  onChange={(e) => {
                    setReviewForm((f) => ({ ...f, comment: e.target.value }));
                    setReviewFeedback({ type: "", text: "" });
                  }}
                />
              </label>

              {reviewFeedback.text && (
                <div
                  className={`ProductDetail-reviewAlert ${
                    reviewFeedback.type === "success" ? "is-success" : "is-error"
                  }`}
                  role="alert"
                >
                  {reviewFeedback.text}
                </div>
              )}

              <button type="submit" className="ProductDetail-reviewSubmit" disabled={reviewBusy}>
                {reviewBusy ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="ProductDetail-related">
            <div className="ProductDetail-relatedHead">
              <h2>Related Products</h2>
              <Link to="/products">View All</Link>
            </div>
            <div className="ProductDetail-relatedGrid">
              {related.map((item) => {
                const relImg = resolveUrl(
                  (Array.isArray(item.images) && item.images.find(Boolean)) ||
                    item.image ||
                    ""
                );
                const relMrp = Math.max(0, Number(item.price) || 0);
                const relDisc = Math.min(100, Math.max(0, Number(item.discount) || 0));
                const relPrice =
                  relDisc > 0 ? Math.round(relMrp * (1 - relDisc / 100)) : relMrp;

                return (
                  <Link
                    to={`/product/${toProductSlug(item.title) || item.id || item._id}`}
                    key={item.id || item._id}
                    className="ProductDetail-relatedCard"
                  >
                    <div className="ProductDetail-relatedMedia">
                      {relDisc > 0 && <span>{relDisc}% OFF</span>}
                      {relImg ? (
                        <img src={relImg} alt={item.title} loading="lazy" />
                      ) : (
                        <FiPackage size={28} />
                      )}
                    </div>
                    <div className="ProductDetail-relatedBody">
                      <h3>{item.title}</h3>
                      <p>{item.brandName || item.category}</p>
                      <strong>{formatPrice(relPrice)}</strong>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductDetail;
