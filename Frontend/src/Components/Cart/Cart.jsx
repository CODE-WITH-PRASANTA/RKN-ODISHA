import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Home,
  ChevronRight,
  Trash2,
  Minus,
  Plus,
  ArrowLeft,
  ArrowRight,
  Lock,
  ShieldCheck,
  Star,
  ChevronLeft,
  CheckCircle2,
  PackageOpen,
  Package,
  Tag,
  X,
  MapPin,
} from "lucide-react";
import {
  clearCartStore,
  fetchAuthMe,
  fetchCartFromDb,
  getCartMap,
  getStoredUser,
  getWishlistIds,
  normalizeStoreProduct,
  removeFromCartStore,
  setStoredUser,
  subscribeShopStore,
  toggleWishlistId,
  updateCartQtyInStore,
} from "../../utils/shopStore";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { launchRazorpayCheckout } from "../../utils/razorpay";
import "./Cart.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const COUPON_CATALOG = {
  RKN10: { type: "percent", value: 10, maxDiscount: 500, label: "10% OFF" },
  WELCOME20: { type: "percent", value: 20, maxDiscount: 500, label: "20% OFF" },
  SAVE50: { type: "flat", value: 50, label: "₹50 OFF" },
  FREESHIP: { type: "freeship", value: 0, label: "Free Shipping" },
};

const COUPON_STORAGE_KEY = "rkn_cart_coupon";

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const Cart = () => {
  const navigate = useNavigate();

  const [allProducts, setAllProducts] = useState([]);
  const [dbCartEntries, setDbCartEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartMap, setCartMap] = useState(getCartMap);
  const [wishlistIds, setWishlistIds] = useState(getWishlistIds);

  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [addresses, setAddresses] = useState(() => {
    const u = getStoredUser();
    return Array.isArray(u?.addresses) ? u.addresses : [];
  });
  const [selectedAddrIdx, setSelectedAddrIdx] = useState(0);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressModalTab, setAddressModalTab] = useState("All");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY) || "";
      return COUPON_CATALOG[saved] ? saved : "";
    } catch {
      return "";
    }
  });
  const [couponFeedback, setCouponFeedback] = useState({ type: "", text: "" });

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [showAllRecommended, setShowAllRecommended] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [checkoutNotice, setCheckoutNotice] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetchCartFromDb(),
      fetch(`${API_BASE}/products`)
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetchAuthMe(),
    ])
      .then(([cartEntries, prodList, me]) => {
        if (!active) return;
        setDbCartEntries(Array.isArray(cartEntries) ? cartEntries : []);
        const normalized = (Array.isArray(prodList) ? prodList : [])
          .filter((p) => p && p.status !== "Inactive")
          .map((p, idx) => normalizeStoreProduct(p, idx));
        setAllProducts(normalized);
        if (me) {
          setCurrentUser(me);
          setAddresses(Array.isArray(me.addresses) ? me.addresses : []);
        }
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
      setCartMap(getCartMap());
      setWishlistIds(getWishlistIds());
      const u = getStoredUser();
      setCurrentUser(u);
      setAddresses(Array.isArray(u?.addresses) ? u.addresses : []);
    });
  }, []);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 2200);
  };

  const cartItems = useMemo(() => {
    const productById = new Map();
    for (const p of allProducts) {
      productById.set(p.id, p);
    }
    for (const entry of dbCartEntries) {
      if (entry?.product && !productById.has(String(entry.productId))) {
        const norm = normalizeStoreProduct(entry.product);
        productById.set(norm.id, norm);
      }
    }

    const result = [];
    for (const [id, rawQty] of Object.entries(cartMap)) {
      const qty = Number(rawQty) || 0;
      const p = productById.get(id);
      if (!p || qty <= 0) continue;
      const quantity = p.stock > 0 ? Math.min(p.stock, qty) : qty;
      result.push({ ...p, quantity });
    }
    return result;
  }, [allProducts, dbCartEntries, cartMap]);

  const recommendedProducts = useMemo(() => {
    const inCartSet = new Set(cartItems.map((i) => i.id));
    const candidates = allProducts.filter((p) => !inCartSet.has(p.id));
    return candidates.length > 0 ? candidates : allProducts;
  }, [allProducts, cartItems]);

  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || subtotalAmount <= 0) return 0;
    const rule = COUPON_CATALOG[appliedCoupon];
    if (!rule) return 0;
    if (rule.type === "percent") {
      const raw = Math.round((subtotalAmount * rule.value) / 100);
      return Math.min(subtotalAmount, rule.maxDiscount ? Math.min(raw, rule.maxDiscount) : raw);
    }
    if (rule.type === "flat") {
      return Math.min(subtotalAmount, rule.value);
    }
    return 0;
  }, [appliedCoupon, subtotalAmount]);

  const shippingCharges =
    subtotalAmount === 0 ||
    subtotalAmount >= 499 ||
    appliedCoupon === "FREESHIP"
      ? 0
      : 99;
  const totalAmount = Math.max(0, subtotalAmount - couponDiscount + shippingCharges);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setCouponFeedback({ type: "error", text: "Add items to your cart first." });
      return;
    }
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ type: "error", text: "Enter a coupon code." });
      return;
    }
    if (!COUPON_CATALOG[code]) {
      setCouponFeedback({ type: "error", text: "Invalid coupon. Try RKN10, SAVE50, or FREESHIP." });
      return;
    }
    setAppliedCoupon(code);
    setCouponInput("");
    try {
      localStorage.setItem(COUPON_STORAGE_KEY, code);
    } catch {}
    setCouponFeedback({
      type: "success",
      text: `Coupon ${code} applied (${COUPON_CATALOG[code].label})!`,
    });
    triggerToast(`Coupon ${code} applied`);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon("");
    setCouponFeedback({ type: "", text: "" });
    try {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    } catch {}
    triggerToast("Coupon removed");
  };

  const handleIncreaseQty = (item) => {
    updateCartQtyInStore(item.id, 1, item.stock);
    setCheckoutNotice("");
  };

  const handleDecreaseQty = (item) => {
    updateCartQtyInStore(item.id, -1, item.stock);
    setCheckoutNotice("");
  };

  const handleRemoveItem = (id, name) => {
    removeFromCartStore(id);
    triggerToast(`${name} removed from cart`);
    setCheckoutNotice("");
  };

  const handleClearCart = () => {
    if (cartItems.length === 0) return;
    clearCartStore();
    setCheckoutNotice("");
    triggerToast("Cart cleared");
  };

  const handleAddRecommended = (product) => {
    updateCartQtyInStore(product.id, 1, product.stock);
    setCheckoutNotice("");
    triggerToast(`${product.name} added to cart`);
  };

  const selectedAddress = addresses[selectedAddrIdx] || addresses[0] || null;

  const goToAddAddress = () => {
    setAddressModalOpen(false);
    navigate("/profile", { state: { tab: "address", returnTo: "/cart" } });
  };

  const handleProceedToCheckout = async () => {
    if (cartItems.length === 0) {
      setCheckoutNotice("Your cart is empty. Add items before checkout.");
      return;
    }

    let user = currentUser || getStoredUser();

    if (!user || (!user.id && !user._id && !user.email)) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    if (!selectedAddress) {
      setCheckoutNotice("Please add a delivery address first.");
      goToAddAddress();
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/orders/create-checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          items: cartItems.map((i) => ({
            productId: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            image: i.image,
          })),
          subtotal: subtotalAmount,
          discount: couponDiscount,
          shipping: shippingCharges,
          total: totalAmount,
          couponCode: appliedCoupon,
          shippingAddress: {
            fullName: selectedAddress.fullName || user.name || "",
            phone: selectedAddress.phone || user.phone || "",
            address: selectedAddress.address || "",
            city: selectedAddress.city || "",
            pincode: selectedAddress.pincode || "",
          },
        }),
      });
      if (res.status === 401) {
        navigate("/login", { state: { from: "/cart" } });
        return;
      }
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Order could not be initiated");
      }

      const createdOrderId = json?.order?._id || json?.order?.id;

      await launchRazorpayCheckout({
        order: json.order,
        razorpayOrderId: json.razorpayOrderId,
        amount: json.amount,
        currency: json.currency || "INR",
        keyId: json.keyId,
        user,
        onSuccess: (verifiedOrder) => {
          clearCartStore();
          setAppliedCoupon("");
          try {
            localStorage.removeItem(COUPON_STORAGE_KEY);
          } catch {}
          triggerToast("Payment successful! Order confirmed.");
          navigate(`/order/${verifiedOrder?._id || verifiedOrder?.id || createdOrderId}`);
        },
        onFailure: (reason, failedOrder) => {
          clearCartStore();
          setAppliedCoupon("");
          try {
            localStorage.removeItem(COUPON_STORAGE_KEY);
          } catch {}
          setCheckoutNotice(
            `${reason || "Payment not completed."} You can complete payment from your order page.`
          );
          navigate(`/order/${failedOrder?._id || failedOrder?.id || createdOrderId}`);
        },
      });
    } catch (err) {
      setCheckoutNotice(err?.message || "Checkout failed. Please try again.");
    }
  };

  const visibleRecommended = useMemo(() => {
    if (!recommendedProducts.length) return [];
    if (showAllRecommended || recommendedProducts.length <= 4) {
      return recommendedProducts;
    }
    const result = [];
    const count = Math.min(4, recommendedProducts.length);
    for (let i = 0; i < count; i += 1) {
      result.push(
        recommendedProducts[(carouselIndex + i) % recommendedProducts.length]
      );
    }
    return result;
  }, [recommendedProducts, carouselIndex, showAllRecommended]);

  const handlePrevCarousel = () => {
    if (!recommendedProducts.length) return;
    setCarouselIndex((prev) =>
      prev === 0 ? recommendedProducts.length - 1 : prev - 1
    );
  };

  const handleNextCarousel = () => {
    if (!recommendedProducts.length) return;
    setCarouselIndex((prev) => (prev + 1) % recommendedProducts.length);
  };

  return (
    <section className="Cart-wrapper">
      <div className="Cart-bg-ring Cart-bg-ring--left" aria-hidden="true" />
      <div className="Cart-bg-ring Cart-bg-ring--right" aria-hidden="true" />

      <div className="Cart-container">
        <header className="Cart-page-header" style={{ justifyContent: "flex-end" }}>
          <nav className="Cart-breadcrumb" aria-label="Breadcrumb">
            <Link to="/" className="Cart-breadcrumb-link">
              <Home size={14} strokeWidth={2.2} />
              <span>Home</span>
            </Link>
            <ChevronRight size={14} className="Cart-breadcrumb-sep" />
            <span className="Cart-breadcrumb-current">Cart</span>
          </nav>
        </header>

        {toastMessage && (
          <div className="Cart-toast" role="status">
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="Cart-main-grid">
          <div className="Cart-left-column">
            {/* Delivery Address Panel (Left Side) */}
            <div className="Cart-address-panel">
              <div className="Cart-address-head">
                <div className="Cart-address-titleWrap">
                  <span className="Cart-address-icon">
                    <MapPin size={17} strokeWidth={2.2} />
                  </span>
                  <div className="Cart-address-selectedWrap">
                    <div className="Cart-address-cardTop">
                      <h3>Delivery Address</h3>
                      {selectedAddress && (
                        <span className="Cart-address-tag">
                          {selectedAddress.label || "Home"}
                        </span>
                      )}
                    </div>
                    {!currentUser ? (
                      <p>Login to use or add your saved delivery address</p>
                    ) : selectedAddress ? (
                      <p className="Cart-address-summary">
                        {selectedAddress.fullName ? (
                          <strong>{selectedAddress.fullName} · </strong>
                        ) : null}
                        {selectedAddress.address}, {selectedAddress.city},{" "}
                        {selectedAddress.state || "Odisha"} - {selectedAddress.pincode}
                        {selectedAddress.phone ? ` (${selectedAddress.phone})` : ""}
                      </p>
                    ) : (
                      <p>No saved delivery address yet</p>
                    )}
                  </div>
                </div>

                {!currentUser ? (
                  <button
                    type="button"
                    className="Cart-address-toggleBtn"
                    onClick={() => navigate("/login", { state: { from: "/cart" } })}
                  >
                    Login
                  </button>
                ) : selectedAddress ? (
                  <button
                    type="button"
                    className="Cart-address-toggleBtn"
                    onClick={() => setAddressModalOpen(true)}
                  >
                    Change
                  </button>
                ) : (
                  <button
                    type="button"
                    className="Cart-address-toggleBtn"
                    onClick={goToAddAddress}
                  >
                    + Add New Address
                  </button>
                )}
              </div>
            </div>

            <div className="Cart-items-panel">
            <div className="Cart-panel-header">
              <div className="Cart-panel-header-left">
                <ShoppingCart size={18} strokeWidth={2.2} />
                <h2 className="Cart-panel-title">
                  Your Cart ({totalItemCount}{" "}
                  {totalItemCount === 1 ? "Item" : "Items"})
                </h2>
              </div>

              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearCart}
                  className="Cart-clear-btn"
                >
                  <Trash2 size={15} strokeWidth={2.1} />
                  <span>Clear Cart</span>
                </button>
              )}
            </div>

            <div className="Cart-items-body">
              {loading ? (
                <div className="Cart-empty-state">
                  <p className="Cart-empty-text">Loading your cart...</p>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="Cart-empty-state">
                  <div className="Cart-empty-icon">
                    <PackageOpen size={36} strokeWidth={1.8} />
                  </div>
                  <h3 className="Cart-empty-title">Your cart is empty</h3>
                  <p className="Cart-empty-text">
                    Explore our store products below or continue browsing.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/products")}
                    className="Cart-empty-cta"
                  >
                    <ArrowLeft size={16} />
                    <span>Continue Shopping</span>
                  </button>
                </div>
              ) : (
                <div className="Cart-item-list">
                  {cartItems.map((item) => {
                    const lineTotal = item.price * item.quantity;
                    return (
                      <div key={item.id} className="Cart-item-row">
                        <div
                          className="Cart-item-thumb-box"
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate(`/product/${item.slug}`)}
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="Cart-item-thumb"
                              loading="lazy"
                            />
                          ) : (
                            <Package size={24} />
                          )}
                        </div>

                        <div
                          className="Cart-item-meta"
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate(`/product/${item.slug}`)}
                        >
                          <h3 className="Cart-item-name">{item.name}</h3>
                          <div className="Cart-item-submeta">
                            {item.category && (
                              <>
                                <span className="Cart-item-category">
                                  {item.category}
                                </span>
                                <span className="Cart-item-dot">•</span>
                              </>
                            )}
                            <span className="Cart-item-stock">
                              <span className="Cart-stock-badge" />
                              {item.inStock ? "In Stock" : "Available"}
                            </span>
                          </div>
                        </div>

                        <div className="Cart-item-unit-price">
                          {formatINR(item.price)}
                        </div>

                        <div
                          className="Cart-qty-control"
                          role="group"
                          aria-label={`Quantity for ${item.name}`}
                        >
                          <button
                            type="button"
                            onClick={() => handleDecreaseQty(item)}
                            className="Cart-qty-btn"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus size={14} strokeWidth={2.4} />
                          </button>
                          <span className="Cart-qty-value">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleIncreaseQty(item)}
                            disabled={item.stock > 0 && item.quantity >= item.stock}
                            className="Cart-qty-btn"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus size={14} strokeWidth={2.4} />
                          </button>
                        </div>

                        <div className="Cart-item-line-total">
                          {formatINR(lineTotal)}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id, item.name)}
                          className="Cart-delete-btn"
                          aria-label={`Remove ${item.name}`}
                          title="Remove item"
                        >
                          <Trash2 size={17} strokeWidth={2} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="Cart-continue-bar">
                <button
                  type="button"
                  onClick={() => navigate("/products")}
                  className="Cart-continue-btn"
                >
                  <ArrowLeft size={16} strokeWidth={2.2} />
                  <span>Continue Shopping</span>
                </button>
              </div>
            </div>
          </div>
          </div>

          <aside className="Cart-summary-panel" aria-label="Order Summary">
            <div className="Cart-panel-header">
              <h2 className="Cart-panel-title">Order Summary</h2>
            </div>

            <div className="Cart-summary-body">
              <div className="Cart-summary-rows">
                <div className="Cart-summary-row">
                  <span className="Cart-summary-label">
                    Subtotal ({totalItemCount}{" "}
                    {totalItemCount === 1 ? "Item" : "Items"})
                  </span>
                  <span className="Cart-summary-value">
                    {formatINR(subtotalAmount)}
                  </span>
                </div>

                <div className="Cart-summary-row">
                  <span className="Cart-summary-label">Shipping Charges</span>
                  <span className="Cart-summary-shipping">
                    {shippingCharges === 0 ? "Free" : formatINR(shippingCharges)}
                  </span>
                </div>

                {couponDiscount > 0 && (
                  <div className="Cart-summary-row">
                    <span className="Cart-summary-label">
                      Coupon ({appliedCoupon})
                    </span>
                    <span className="Cart-summary-discount">
                      -{formatINR(couponDiscount)}
                    </span>
                  </div>
                )}
              </div>

              <div className="Cart-summary-divider" />

              <div className="Cart-summary-total-row">
                <span className="Cart-total-label">Total Amount</span>
                <span className="Cart-total-value">
                  {formatINR(totalAmount)}
                </span>
              </div>

              {checkoutNotice && (
                <div className="Cart-checkout-notice" role="alert">
                  {checkoutNotice}
                </div>
              )}

              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="Cart-checkout-btn"
              >
                <Lock size={16} strokeWidth={2.3} />
                <span>Proceed to Checkout</span>
                <ArrowRight size={17} strokeWidth={2.3} />
              </button>

              <div className="Cart-coupon-box">
                <div className="Cart-coupon-head">
                  <Tag size={15} strokeWidth={2.2} />
                  <span>Apply Coupon</span>
                </div>

                {appliedCoupon ? (
                  <div className="Cart-coupon-applied">
                    <span>
                      <strong>{appliedCoupon}</strong> ({COUPON_CATALOG[appliedCoupon]?.label}) applied
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      aria-label="Remove coupon"
                      title="Remove coupon"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <form className="Cart-coupon-form" onSubmit={handleApplyCoupon} noValidate>
                    <input
                      type="text"
                      placeholder="Enter coupon code (e.g. RKN10)"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        if (couponFeedback.text) setCouponFeedback({ type: "", text: "" });
                      }}
                      aria-label="Coupon code"
                    />
                    <button type="submit">Apply</button>
                  </form>
                )}

                {couponFeedback.text && (
                  <p
                    className={`Cart-coupon-msg ${
                      couponFeedback.type === "error" ? "is-error" : "is-success"
                    }`}
                  >
                    {couponFeedback.text}
                  </p>
                )}
              </div>

              <div className="Cart-security-box">
                <div className="Cart-security-head">
                  <ShieldCheck size={16} strokeWidth={2.2} />
                  <span>Secure &amp; Safe Checkout</span>
                </div>
                <p className="Cart-security-sub">
                  Your information is 100% secure
                </p>
              </div>
            </div>
          </aside>
        </div>

        {visibleRecommended.length > 0 && (
          <section
            className="Cart-recommend-section"
            aria-labelledby="Cart-recommend-heading"
          >
            <div className="Cart-recommend-header">
              <div className="Cart-recommend-title-wrap">
                <Star
                  size={17}
                  className="Cart-recommend-star"
                  fill="currentColor"
                />
                <h2 id="Cart-recommend-heading" className="Cart-recommend-title">
                  You May Also Like
                </h2>
              </div>

              {recommendedProducts.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllRecommended((prev) => !prev)}
                  className="Cart-view-more-btn"
                >
                  <span>{showAllRecommended ? "Show Less" : "View More"}</span>
                  <ArrowRight size={15} strokeWidth={2.3} />
                </button>
              )}
            </div>

            <div className="Cart-carousel-wrap">
              {!showAllRecommended && recommendedProducts.length > 4 && (
                <button
                  type="button"
                  onClick={handlePrevCarousel}
                  className="Cart-carousel-nav Cart-carousel-nav--prev"
                  aria-label="Previous recommended products"
                >
                  <ChevronLeft size={20} strokeWidth={2.3} />
                </button>
              )}

              <div className="Cart-recommend-grid">
                {visibleRecommended.map((product) => {
                  const inWishlist = wishlistIds.includes(product.id);
                  return (
                    <article
                      key={product.id}
                      className="Cart-rec-card"
                      onClick={() => navigate(`/product/${product.slug}`)}
                    >
                      <div className="Cart-rec-img-box">
                        {product.discount > 0 && (
                          <span className="Cart-rec-badge">{product.discount}% OFF</span>
                        )}
                        <button
                          type="button"
                          className={`Cart-rec-wish ${inWishlist ? "is-active" : ""}`}
                          aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlistId(product.id);
                          }}
                        >
                          {inWishlist ? <FaHeart size={14} /> : <FaRegHeart size={14} />}
                        </button>
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="Cart-rec-img"
                            loading="lazy"
                          />
                        ) : (
                          <Package size={32} className="Cart-rec-placeholder" />
                        )}
                      </div>

                      <div className="Cart-rec-body">
                        <div className="Cart-rec-meta">
                          {product.category && (
                            <span className="Cart-rec-cat">{product.category}</span>
                          )}
                          <span
                            className={`Cart-rec-stock ${
                              product.stock === 0 ? "is-out" : product.stock <= 5 ? "is-low" : ""
                            }`}
                          >
                            {product.stock === 0
                              ? "Out of Stock"
                              : product.stock <= 5
                                ? `Only ${product.stock} left`
                                : "In Stock"}
                          </span>
                        </div>

                        <h3 className="Cart-rec-name" title={product.name}>
                          {product.name}
                        </h3>
                        <p className="Cart-rec-brand">By {product.brandName}</p>

                        <div className="Cart-rec-rating">
                          <Star size={13} fill="#f59e0b" color="#f59e0b" />
                          <span>({product.rating > 0 ? product.rating.toFixed(1) : "0.0"})</span>
                        </div>

                        <div className="Cart-rec-priceRow">
                          <span className="Cart-rec-price">{formatINR(product.price)}</span>
                          {product.discount > 0 && product.mrp > product.price && (
                            <>
                              <span className="Cart-rec-mrp">{formatINR(product.mrp)}</span>
                              <span className="Cart-rec-save">Save {formatINR(product.mrp - product.price)}</span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddRecommended(product);
                          }}
                          className="Cart-rec-add-btn"
                        >
                          <ShoppingCart size={15} strokeWidth={2.3} />
                          <span>Add to Cart</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {!showAllRecommended && recommendedProducts.length > 4 && (
                <button
                  type="button"
                  onClick={handleNextCarousel}
                  className="Cart-carousel-nav Cart-carousel-nav--next"
                  aria-label="Next recommended products"
                >
                  <ChevronRight size={20} strokeWidth={2.3} />
                </button>
              )}
            </div>
            {addressModalOpen && (
        <div
          className="Cart-address-modalOverlay"
          onClick={() => setAddressModalOpen(false)}
        >
          <div
            className="Cart-address-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Select Delivery Address"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="Cart-address-modalHead">
              <h3>Select Delivery Address</h3>
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="Cart-address-modalTabs" role="tablist" aria-label="Address type filter">
              {["All", "Home", "Work"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={addressModalTab === tab}
                  className={addressModalTab === tab ? "is-active" : ""}
                  onClick={() => setAddressModalTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="Cart-address-modalList">
              {addresses
                .map((addr, idx) => ({ addr, idx }))
                .filter(
                  ({ addr }) =>
                    addressModalTab === "All" ||
                    String(addr.label || "Home").toLowerCase() === addressModalTab.toLowerCase()
                )
                .map(({ addr, idx }) => {
                  const isSelected = idx === selectedAddrIdx;
                  return (
                    <label
                      key={addr._id || idx}
                      className={`Cart-address-card ${isSelected ? "is-selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="cartModalDeliveryAddress"
                        checked={isSelected}
                        onChange={() => {
                          setSelectedAddrIdx(idx);
                          setAddressModalOpen(false);
                          triggerToast("Delivery address selected");
                        }}
                      />
                      <div className="Cart-address-cardBody">
                        <div className="Cart-address-cardTop">
                          <span className="Cart-address-tag">{addr.label || "Home"}</span>
                          {addr.fullName && <strong>{addr.fullName}</strong>}
                          {addr.phone && <small>{addr.phone}</small>}
                        </div>
                        <p>
                          {addr.address}, {addr.city}, {addr.state || "Odisha"} - {addr.pincode}
                        </p>
                      </div>
                    </label>
                  );
                })}
            </div>

            <div className="Cart-address-modalFoot">
              <button
                type="button"
                className="Cart-address-saveBtn"
                onClick={goToAddAddress}
              >
                + Add New Address
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
        )}
      </div>
      {addressModalOpen && (
        <div
          className="Cart-address-modalOverlay"
          onClick={() => setAddressModalOpen(false)}
        >
          <div
            className="Cart-address-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Select Delivery Address"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="Cart-address-modalHead">
              <h3>Select Delivery Address</h3>
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="Cart-address-modalTabs" role="tablist" aria-label="Address type filter">
              {["All", "Home", "Work"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={addressModalTab === tab}
                  className={addressModalTab === tab ? "is-active" : ""}
                  onClick={() => setAddressModalTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="Cart-address-modalList">
              {addresses
                .map((addr, idx) => ({ addr, idx }))
                .filter(
                  ({ addr }) =>
                    addressModalTab === "All" ||
                    String(addr.label || "Home").toLowerCase() === addressModalTab.toLowerCase()
                )
                .map(({ addr, idx }) => {
                  const isSelected = idx === selectedAddrIdx;
                  return (
                    <label
                      key={addr._id || idx}
                      className={`Cart-address-card ${isSelected ? "is-selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="cartModalDeliveryAddress"
                        checked={isSelected}
                        onChange={() => {
                          setSelectedAddrIdx(idx);
                          setAddressModalOpen(false);
                          triggerToast("Delivery address selected");
                        }}
                      />
                      <div className="Cart-address-cardBody">
                        <div className="Cart-address-cardTop">
                          <span className="Cart-address-tag">{addr.label || "Home"}</span>
                          {addr.fullName && <strong>{addr.fullName}</strong>}
                          {addr.phone && <small>{addr.phone}</small>}
                        </div>
                        <p>
                          {addr.address}, {addr.city}, {addr.state || "Odisha"} - {addr.pincode}
                        </p>
                      </div>
                    </label>
                  );
                })}
            </div>

            <div className="Cart-address-modalFoot">
              <button
                type="button"
                className="Cart-address-saveBtn"
                onClick={goToAddAddress}
              >
                + Add New Address
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Cart;
