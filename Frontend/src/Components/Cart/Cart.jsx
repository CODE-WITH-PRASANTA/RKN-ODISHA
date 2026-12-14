import React, { useState, useMemo } from "react";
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
} from "lucide-react";
import "./Cart.css";

const INITIAL_CART_ITEMS = [
  {
    id: "dell-inspiron-15",
    name: "Dell Inspiron 15 Laptop",
    category: "Electronics",
    inStock: true,
    price: 59990,
    quantity: 1,
    image:
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "samsung-galaxy-a36",
    name: "Samsung Galaxy A36",
    category: "Mobiles",
    inStock: true,
    price: 28999,
    quantity: 1,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "boat-headphones",
    name: "boAt Headphones",
    category: "Accessories",
    inStock: true,
    price: 1999,
    quantity: 1,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "boat-earbuds",
    name: "Boat Earbuds",
    category: "Accessories",
    inStock: true,
    price: 1499,
    quantity: 1,
    image:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=240&q=80",
  },
];

const RECOMMENDED_ITEMS = [
  {
    id: "rec-dell-inspiron-15",
    name: "Dell Inspiron 15 Laptop",
    category: "Electronics",
    inStock: true,
    price: 59990,
    image:
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=260&q=80",
  },
  {
    id: "rec-samsung-galaxy-a36",
    name: "Samsung Galaxy A36",
    category: "Mobiles",
    inStock: true,
    price: 28999,
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=260&q=80",
  },
  {
    id: "rec-boat-earbuds",
    name: "boAt Earbuds",
    category: "Accessories",
    inStock: true,
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=260&q=80",
  },
  {
    id: "rec-boat-headphones",
    name: "boAt Headphones",
    category: "Accessories",
    inStock: true,
    price: 1999,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=260&q=80",
  },
  {
    id: "rec-redmi-pad",
    name: "Redmi Pad",
    category: "Tablets",
    inStock: true,
    price: 14999,
    image:
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=260&q=80",
  },
  {
    id: "rec-mi-powerbank",
    name: "Mi Power Bank 20000mAh",
    category: "Accessories",
    inStock: true,
    price: 1799,
    image:
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=260&q=80",
  },
  {
    id: "rec-smart-watch",
    name: "Noise Smart Watch",
    category: "Wearables",
    inStock: true,
    price: 2499,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=260&q=80",
  },
];

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const Cart = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState(INITIAL_CART_ITEMS);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [showAllRecommended, setShowAllRecommended] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [checkoutNotice, setCheckoutNotice] = useState("");

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 2200);
  };

  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const shippingCharges = subtotalAmount === 0 || subtotalAmount >= 499 ? 0 : 99;
  const totalAmount = subtotalAmount + shippingCharges;

  const handleIncreaseQty = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
    setCheckoutNotice("");
  };

  const handleDecreaseQty = (id) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
    setCheckoutNotice("");
  };

  const handleRemoveItem = (id, name) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    triggerToast(`${name} removed from cart`);
    setCheckoutNotice("");
  };

  const handleClearCart = () => {
    if (cartItems.length === 0) return;
    setCartItems([]);
    setCheckoutNotice("");
    triggerToast("Cart cleared");
  };

  const handleAddRecommended = (product) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.name.toLowerCase() === product.name.toLowerCase()
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `${product.id}-${Date.now()}`,
          name: product.name,
          category: product.category,
          inStock: product.inStock,
          price: product.price,
          quantity: 1,
          image: product.image,
        },
      ];
    });
    setCheckoutNotice("");
    triggerToast(`${product.name} added to cart`);
  };

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      setCheckoutNotice("Your cart is empty. Add items before checkout.");
      return;
    }
    setCheckoutNotice(
      `Proceeding to checkout with ${totalItemCount} item(s) — Total: ${formatINR(
        totalAmount
      )}`
    );
    // Replace with actual route when checkout page is ready:
    // navigate("/checkout", { state: { items: cartItems, totalAmount } });
  };

  const visibleRecommended = useMemo(() => {
    if (showAllRecommended) return RECOMMENDED_ITEMS;
    const result = [];
    const count = Math.min(6, RECOMMENDED_ITEMS.length);
    for (let i = 0; i < count; i += 1) {
      result.push(
        RECOMMENDED_ITEMS[(carouselIndex + i) % RECOMMENDED_ITEMS.length]
      );
    }
    return result;
  }, [carouselIndex, showAllRecommended]);

  const handlePrevCarousel = () => {
    setCarouselIndex((prev) =>
      prev === 0 ? RECOMMENDED_ITEMS.length - 1 : prev - 1
    );
  };

  const handleNextCarousel = () => {
    setCarouselIndex((prev) => (prev + 1) % RECOMMENDED_ITEMS.length);
  };

  return (
    <section className="Cart-wrapper">
      {/* Subtle decorative rings */}
      <div className="Cart-bg-ring Cart-bg-ring--left" aria-hidden="true" />
      <div className="Cart-bg-ring Cart-bg-ring--right" aria-hidden="true" />

      <div className="Cart-container">
        {/* Top Page Header & Breadcrumb */}
        <header className="Cart-page-header">
          <div className="Cart-page-title-group">
            <div className="Cart-page-icon-box" aria-hidden="true">
              <ShoppingCart size={28} strokeWidth={2.3} />
            </div>
            <div>
              <h1 className="Cart-page-title">My Cart</h1>
              <p className="Cart-page-subtitle">
                Review your cart items and proceed to checkout
              </p>
            </div>
          </div>

          <nav className="Cart-breadcrumb" aria-label="Breadcrumb">
            <Link to="/" className="Cart-breadcrumb-link">
              <Home size={14} strokeWidth={2.2} />
              <span>Home</span>
            </Link>
            <ChevronRight size={14} className="Cart-breadcrumb-sep" />
            <span className="Cart-breadcrumb-current">My Cart</span>
          </nav>
        </header>

        {/* Live Action Feedback Toast */}
        {toastMessage && (
          <div className="Cart-toast" role="status">
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Main Two-Column Grid: Cart Items + Order Summary */}
        <div className="Cart-main-grid">
          {/* LEFT / MAIN PANEL: YOUR CART */}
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
              {cartItems.length === 0 ? (
                <div className="Cart-empty-state">
                  <div className="Cart-empty-icon">
                    <PackageOpen size={36} strokeWidth={1.8} />
                  </div>
                  <h3 className="Cart-empty-title">Your cart is empty</h3>
                  <p className="Cart-empty-text">
                    Explore our recommended products below or continue browsing
                    the store.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/")}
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
                        <div className="Cart-item-thumb-box">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="Cart-item-thumb"
                            loading="lazy"
                          />
                        </div>

                        <div className="Cart-item-meta">
                          <h3 className="Cart-item-name">{item.name}</h3>
                          <div className="Cart-item-submeta">
                            <span className="Cart-item-category">
                              {item.category}
                            </span>
                            <span className="Cart-item-dot">•</span>
                            <span className="Cart-item-stock">
                              <span className="Cart-stock-badge" />
                              {item.inStock ? "In Stock" : "Out of Stock"}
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
                            onClick={() => handleDecreaseQty(item.id)}
                            className="Cart-qty-btn"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus size={14} strokeWidth={2.4} />
                          </button>
                          <span className="Cart-qty-value">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleIncreaseQty(item.id)}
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

              {/* Bottom Continue Shopping Row */}
              <div className="Cart-continue-bar">
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="Cart-continue-btn"
                >
                  <ArrowLeft size={16} strokeWidth={2.2} />
                  <span>Continue Shopping</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: ORDER SUMMARY */}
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

        {/* BOTTOM SECTION: YOU MAY ALSO LIKE */}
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

            <button
              type="button"
              onClick={() => setShowAllRecommended((prev) => !prev)}
              className="Cart-view-more-btn"
            >
              <span>{showAllRecommended ? "Show Less" : "View More"}</span>
              <ArrowRight size={15} strokeWidth={2.3} />
            </button>
          </div>

          <div className="Cart-carousel-wrap">
            {!showAllRecommended && (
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
              {visibleRecommended.map((product) => (
                <article key={product.id} className="Cart-rec-card">
                  <div className="Cart-rec-img-box">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="Cart-rec-img"
                      loading="lazy"
                    />
                  </div>

                  <h3 className="Cart-rec-name" title={product.name}>
                    {product.name}
                  </h3>
                  <div className="Cart-rec-price">
                    {formatINR(product.price)}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddRecommended(product)}
                    className="Cart-rec-add-btn"
                  >
                    <ShoppingCart size={14} strokeWidth={2.3} />
                    <span>Add to Cart</span>
                  </button>
                </article>
              ))}
            </div>

            {!showAllRecommended && (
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
        </section>
      </div>
    </section>
  );
};

export default Cart;