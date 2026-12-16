import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  AlertTriangle,
  Receipt,
  Truck,
} from "lucide-react";
import { getStoredUser } from "../../utils/shopStore";
import { launchRazorpayCheckout } from "../../utils/razorpay";
import AccountSidebar from "../AccountSidebar/AccountSidebar";
import "./OrderDetail.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const formatINR = (num) =>
  `₹${Number(num || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const formatDateTime = (dateValue) => {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/orders/${id}`, {
        credentials: "include",
      });
      if (res.status === 401) {
        navigate("/login", { state: { from: `/order/${id}` } });
        return;
      }
      const json = await res.json();
      if (!res.ok || !json?.success || !json?.data) {
        throw new Error(json?.message || "Order not found");
      }
      setOrder(json.data);
    } catch (err) {
      setError(err?.message || "Could not load order details.");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handlePayNow = async () => {
    if (!order || paying) return;
    setPaying(true);
    setNotice({ type: "", text: "" });
    try {
      const res = await fetch(`${API_BASE}/orders/${order._id || order.id}/retry-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (res.status === 401) {
        navigate("/login", { state: { from: `/order/${id}` } });
        return;
      }
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Unable to initiate payment");
      }

      const user = getStoredUser();
      await launchRazorpayCheckout({
        order: json.order,
        razorpayOrderId: json.razorpayOrderId,
        amount: json.amount,
        currency: json.currency || "INR",
        keyId: json.keyId,
        user,
        onSuccess: (updatedOrder) => {
          setOrder(updatedOrder);
          setPaying(false);
          setNotice({
            type: "success",
            text: "Payment successful! Your order is now confirmed.",
          });
        },
        onFailure: (reason, updatedOrder) => {
          if (updatedOrder) setOrder(updatedOrder);
          setPaying(false);
          setNotice({
            type: "error",
            text: reason || "Payment was not completed. You can try again anytime.",
          });
        },
      });
    } catch (err) {
      setPaying(false);
      setNotice({
        type: "error",
        text: err?.message || "Unable to open Razorpay checkout.",
      });
    }
  };

  if (loading) {
    return (
      <div className="OrderDetail-page">
        <div className="OrderDetail-container">
          <div className="OrderDetail-stateCard">Loading order details...</div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="OrderDetail-page">
        <div className="OrderDetail-container">
          <div className="OrderDetail-stateCard OrderDetail-stateCard--error">
            <AlertTriangle size={28} />
            <h2>Order Unavailable</h2>
            <p>{error || "We could not find this order."}</p>
            <Link to="/profile" state={{ tab: "orders" }} className="OrderDetail-backBtn">
              <ArrowLeft size={16} /> Back to My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPaid = order.paymentStatus === "Paid";
  const isFailed = order.paymentStatus === "Failed";
  const items = Array.isArray(order.items) ? order.items : [];
  const addr = order.shippingAddress || {};

  const steps = ["Pending", "Processing", "Shipped", "Out for Delivery", "Delivered"];
  const currentStatus = order.status || "Pending";
  const isCancelled = currentStatus === "Cancelled";
  const activeStepIndex = isCancelled ? -1 : Math.max(0, steps.indexOf(currentStatus));
  const tracking = order.tracking || {};
  const hasTracking = Boolean(
    tracking.nearestHub || tracking.expectedDate || tracking.speedPostId || tracking.deliveryBoyName
  );

  return (
    <div className="OrderDetail-page">
      <div className="OrderDetail-container">
        <div className="OrderDetail-layout">
          <AccountSidebar activeTab="orders" />

          <div className="OrderDetail-main">
            <div className="OrderDetail-topBar">
              <Link to="/profile" state={{ tab: "orders" }} className="OrderDetail-backLink">
                <ArrowLeft size={16} /> Back to My Orders
              </Link>
              <span className="OrderDetail-orderDate">
                Placed on {formatDateTime(order.createdAt)}
              </span>
            </div>

            {notice.text && (
              <div
                className={`OrderDetail-notice ${
                  notice.type === "success"
                    ? "OrderDetail-notice--success"
                    : "OrderDetail-notice--error"
                }`}
              >
                {notice.type === "success" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                <span>{notice.text}</span>
              </div>
            )}

            <div className="OrderDetail-heroCard">
              <div className="OrderDetail-heroTop">
                <div className="OrderDetail-heroLeft">
                  <div className="OrderDetail-heroBadge">
                    <Receipt size={15} /> Order Summary
                  </div>
                  <h1>{order.orderNumber || `Order #${String(order._id || order.id).slice(-6)}`}</h1>
                  <div className="OrderDetail-statusRow">
                    <span
                      className={`OrderDetail-pill OrderDetail-pill--payment-${(
                        order.paymentStatus || "Pending"
                      ).toLowerCase()}`}
                    >
                      {isPaid ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                      Payment: {order.paymentStatus || "Pending"}
                    </span>
                    <span className="OrderDetail-pill OrderDetail-pill--status">
                      <Truck size={14} />
                      Order Status: {currentStatus}
                    </span>
                  </div>
                  {order.razorpayPaymentId && (
                    <p className="OrderDetail-txnId">
                      Transaction ID: <strong>{order.razorpayPaymentId}</strong>
                    </p>
                  )}
                </div>

                <div className="OrderDetail-heroRight">
                  <div className="OrderDetail-totalBox">
                    <span>Total Amount</span>
                    <strong>{formatINR(order.total)}</strong>
                  </div>
                  {!isPaid && (
                    <button
                      type="button"
                      className="OrderDetail-payBtn"
                      onClick={handlePayNow}
                      disabled={paying}
                    >
                      <CreditCard size={17} />
                      {paying ? "Opening Razorpay..." : isFailed ? "Retry Payment" : "Pay Now"}
                    </button>
                  )}
                </div>
              </div>

              {!isCancelled && (
                <div className="OrderDetail-stepper" aria-label="Order progress">
                  {steps.map((stepLabel, idx) => {
                    const done = idx <= activeStepIndex;
                    const completed = idx < activeStepIndex;
                    const current = idx === activeStepIndex;
                    return (
                      <div
                        key={stepLabel}
                        className={`OrderDetail-step ${done ? "is-done" : ""} ${
                          completed ? "is-completed" : ""
                        } ${current ? "is-current" : ""}`}
                      >
                        <div className="OrderDetail-stepDot">
                          {done ? <CheckCircle2 size={14} /> : <span>{idx + 1}</span>}
                        </div>
                        <span className="OrderDetail-stepLabel">
                          {stepLabel === "Pending" ? "Order Placed" : stepLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="OrderDetail-grid">
              <div className="OrderDetail-card">
                <div className="OrderDetail-cardHead">
                  <Package size={18} />
                  <h2>Items Ordered ({items.length})</h2>
                </div>
                <div className="OrderDetail-items">
                  {items.map((item, idx) => (
                    <div key={`${item.productId || idx}-${idx}`} className="OrderDetail-item">
                      <div className="OrderDetail-itemImg">
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          <Package size={22} />
                        )}
                      </div>
                      <div className="OrderDetail-itemInfo">
                        <h4>{item.name}</h4>
                        <p>
                          Qty: {item.quantity} × {formatINR(item.price)}
                        </p>
                      </div>
                      <div className="OrderDetail-itemTotal">
                        {formatINR(Number(item.price || 0) * Number(item.quantity || 1))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="OrderDetail-side">
                {hasTracking && (
                  <div className="OrderDetail-card">
                    <div className="OrderDetail-cardHead">
                      <Truck size={18} />
                      <h2>Shipping & Tracking</h2>
                    </div>
                    <div className="OrderDetail-priceRows">
                      {tracking.nearestHub && (
                        <div>
                          <span>Nearest Hub</span>
                          <strong>{tracking.nearestHub}</strong>
                        </div>
                      )}
                      {tracking.expectedDate && (
                        <div>
                          <span>Expected Delivery</span>
                          <strong>{tracking.expectedDate}</strong>
                        </div>
                      )}
                      {tracking.speedPostId && (
                        <div>
                          <span>Speed Post ID</span>
                          <strong>{tracking.speedPostId}</strong>
                        </div>
                      )}
                      {tracking.deliveryBoyName && (
                        <div>
                          <span>Delivery Boy</span>
                          <strong>{tracking.deliveryBoyName}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="OrderDetail-card">
                  <div className="OrderDetail-cardHead">
                    <MapPin size={18} />
                    <h2>Delivery Address</h2>
                  </div>
                  <div className="OrderDetail-addressBody">
                    <strong>{addr.fullName || order.customerName || "Customer"}</strong>
                    <p>
                      {addr.address}
                      {addr.city ? `, ${addr.city}` : ""}
                      {addr.pincode ? ` - ${addr.pincode}` : ""}
                    </p>
                    {addr.phone && <p className="OrderDetail-phone">Phone: {addr.phone}</p>}
                  </div>
                </div>

                <div className="OrderDetail-card">
                  <div className="OrderDetail-cardHead">
                    <CreditCard size={18} />
                    <h2>Price Breakdown</h2>
                  </div>
                  <div className="OrderDetail-priceRows">
                    <div>
                      <span>Subtotal</span>
                      <span>{formatINR(order.subtotal || order.total)}</span>
                    </div>
                    {Number(order.discount || 0) > 0 && (
                      <div className="OrderDetail-discountRow">
                        <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
                        <span>-{formatINR(order.discount)}</span>
                      </div>
                    )}
                    <div>
                      <span>Shipping</span>
                      <span>
                        {Number(order.shipping || 0) === 0 ? "Free" : formatINR(order.shipping)}
                      </span>
                    </div>
                    <div className="OrderDetail-grandRow">
                      <strong>Total</strong>
                      <strong>{formatINR(order.total)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
