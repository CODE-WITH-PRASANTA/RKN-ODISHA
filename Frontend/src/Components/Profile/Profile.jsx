import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiCamera,
  FiCheckCircle,
  FiCreditCard,
  FiEdit2,
  FiLock,
  FiLogOut,
  FiMapPin,
  FiPackage,
  FiPlus,
  FiShield,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import {
  fetchAuthMe,
  getStoredUser,
  logoutUser,
  resolveProductImage,
  setStoredUser,
} from "../../utils/shopStore";
import { launchRazorpayCheckout } from "../../utils/razorpay";
import AccountSidebar from "../AccountSidebar/AccountSidebar";
import "./Profile.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const formatINR = (amount) => `₹${(Number(amount) || 0).toLocaleString("en-IN")}`;
const fmtDate = (d) => {
  const dt = new Date(d || Date.now());
  return Number.isNaN(dt.getTime())
    ? ""
    : dt.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
};

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(location.state?.tab || "profile");
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [profileForm, setProfileForm] = useState({ name: "", phone: "", profilePicture: "" });
  const [profileFile, setProfileFile] = useState(null);
  const [profileBusy, setProfileBusy] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addressTab, setAddressTab] = useState("All");
  const [editingAddressIdx, setEditingAddressIdx] = useState(null);
  const [addressDraft, setAddressDraft] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "Odisha",
    pincode: "",
  });
  const [addressBusy, setAddressBusy] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwdBusy, setPwdBusy] = useState(false);

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAuthMe()
      .then((me) => {
        if (!active) return;
        if (!me) {
          navigate("/login", { state: { from: "/profile" }, replace: true });
          return;
        }
        setUser(me);
        setProfileForm({
          name: me.name || "",
          phone: me.phone || "",
          profilePicture: resolveProductImage(me.profilePicture || ""),
        });
        setProfileFile(null);
        setAddresses(Array.isArray(me.addresses) ? me.addresses : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (activeTab !== "orders" || !user) return;
    let active = true;
    setOrdersLoading(true);
    fetch(`${API_BASE}/orders/my`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .catch(() => ({ data: [] }))
      .then((json) => {
        if (active && Array.isArray(json?.data)) {
          setOrders(json.data);
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab, user]);

  const [retryingOrderId, setRetryingOrderId] = useState("");

  const handleRetryOrderPayment = async (e, order) => {
    e.stopPropagation();
    const orderId = order?._id || order?.id;
    if (!orderId || retryingOrderId) return;
    setRetryingOrderId(orderId);
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/retry-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Unable to initiate payment");
      }
      await launchRazorpayCheckout({
        order: json.order,
        razorpayOrderId: json.razorpayOrderId,
        amount: json.amount,
        currency: json.currency || "INR",
        keyId: json.keyId,
        user,
        onSuccess: (updatedOrder) => {
          setOrders((prev) =>
            prev.map((o) =>
              (o._id || o.id) === (updatedOrder._id || updatedOrder.id) ? updatedOrder : o
            )
          );
          setRetryingOrderId("");
          setFeedback({ type: "success", text: "Payment successful! Order confirmed." });
        },
        onFailure: (reason, updatedOrder) => {
          if (updatedOrder) {
            setOrders((prev) =>
              prev.map((o) =>
                (o._id || o.id) === (updatedOrder._id || updatedOrder.id) ? updatedOrder : o
              )
            );
          }
          setRetryingOrderId("");
          setFeedback({
            type: "error",
            text: reason || "Payment was not completed.",
          });
        },
      });
    } catch (err) {
      setRetryingOrderId("");
      setFeedback({ type: "error", text: err?.message || "Unable to open Razorpay." });
    }
  };

  useEffect(() => {
    if (!feedback.text) return undefined;
    const t = setTimeout(() => setFeedback({ type: "", text: "" }), 3000);
    return () => clearTimeout(t);
  }, [feedback]);

  const handlePickAvatar = (file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/i.test(file.type) || file.size > 5 * 1024 * 1024) {
      return setFeedback({ type: "error", text: "Choose a JPG, PNG, or WEBP image under 5MB." });
    }
    const preview = URL.createObjectURL(file);
    setProfileFile(file);
    setProfileForm((f) => {
      if (f.profilePicture?.startsWith("blob:")) URL.revokeObjectURL(f.profilePicture);
      return { ...f, profilePicture: preview };
    });
  };

  const handleRemoveAvatar = () => {
    setProfileFile(null);
    setProfileForm((f) => {
      if (f.profilePicture?.startsWith("blob:")) URL.revokeObjectURL(f.profilePicture);
      return { ...f, profilePicture: "" };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      return setFeedback({ type: "error", text: "Full name is required." });
    }
    setProfileBusy(true);
    try {
      const fd = new FormData();
      fd.append("name", profileForm.name.trim());
      fd.append("phone", profileForm.phone.trim());
      if (profileFile) {
        fd.append("profilePicture", profileFile);
      } else if (!profileForm.profilePicture) {
        fd.append("profilePicture", "");
      }

      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: "PUT",
        credentials: "include",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || "Update failed");
      setUser(json.user);
      setStoredUser(json.user);
      setProfileFile(null);
      setProfileForm((f) => ({
        ...f,
        name: json.user?.name || f.name,
        phone: json.user?.phone || f.phone,
        profilePicture: resolveProductImage(json.user?.profilePicture || ""),
      }));
      setFeedback({ type: "success", text: "Profile updated successfully!" });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Failed to update profile" });
    } finally {
      setProfileBusy(false);
    }
  };

  const persistAddresses = async (nextList, msg) => {
    setAddressBusy(true);
    try {
      const res = await fetch(`${API_BASE}/auth/addresses`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ addresses: nextList }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed to save addresses");
      const saved = Array.isArray(json.user?.addresses) ? json.user.addresses : nextList;
      setAddresses(saved);
      setStoredUser(json.user);
      if (saved[0]) {
        try {
          localStorage.setItem("rkn_delivery_location", JSON.stringify(saved[0]));
        } catch {}
      }
      setFeedback({ type: "success", text: msg });
      return true;
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Could not save address" });
      return false;
    } finally {
      setAddressBusy(false);
    }
  };

  const resetAddressDraft = () => {
    setEditingAddressIdx(null);
    setAddressDraft({
      label: "Home",
      fullName: "",
      phone: "",
      address: "",
      city: "",
      state: "Odisha",
      pincode: "",
    });
  };

  const handleStartEditAddress = (addr, idx) => {
    setEditingAddressIdx(idx);
    setAddressDraft({
      label: addr.label || "Home",
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      address: addr.address || "",
      city: addr.city || "",
      state: addr.state || "Odisha",
      pincode: addr.pincode || "",
    });
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addressDraft.address.trim() || !addressDraft.city.trim() || !addressDraft.pincode.trim()) {
      return setFeedback({ type: "error", text: "Address, city, and pincode are required." });
    }
    const entry = {
      ...addressDraft,
      fullName: addressDraft.fullName.trim() || user?.name || "",
      phone: addressDraft.phone.trim() || user?.phone || "",
      isDefault: editingAddressIdx !== null ? Boolean(addresses[editingAddressIdx]?.isDefault) : addresses.length === 0,
    };
    const next =
      editingAddressIdx !== null
        ? addresses.map((a, i) => (i === editingAddressIdx ? entry : a))
        : [entry, ...addresses];

    const ok = await persistAddresses(
      next,
      editingAddressIdx !== null ? "Address updated!" : "Address saved!"
    );
    if (ok) {
      resetAddressDraft();
      if (location.state?.returnTo) {
        navigate(location.state.returnTo);
      }
    }
  };

  const handleDeleteAddress = (idx) => {
    const next = addresses.filter((_, i) => i !== idx);
    if (editingAddressIdx === idx) resetAddressDraft();
    persistAddresses(next, "Address removed");
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!pwdForm.currentPassword || !pwdForm.newPassword) {
      return setFeedback({ type: "error", text: "Fill in all password fields." });
    }
    if (pwdForm.newPassword.length < 6) {
      return setFeedback({ type: "error", text: "New password must be at least 6 characters." });
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      return setFeedback({ type: "error", text: "New passwords do not match." });
    }
    setPwdBusy(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || "Password reset failed");
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setFeedback({ type: "success", text: "Password updated successfully!" });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Could not update password" });
    } finally {
      setPwdBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  if (loading) {
    return (
      <section className="Profile">
        <div className="Profile-container">
          <div className="Profile-loading">Loading your profile...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="Profile">
      <div className="Profile-container">
        {/* Premium Hero Banner */}
        <header className="Profile-hero">
          <div className="Profile-heroGlow" aria-hidden="true" />
          <div className="Profile-heroLeft">
            <div className="Profile-heroAvatar">
              {user?.profilePicture ? (
                <img
                  src={resolveProductImage(user.profilePicture)}
                  alt={user?.name || "Profile"}
                />
              ) : (
                String(user?.name || user?.email || "U").charAt(0).toUpperCase()
              )}
            </div>
            <div className="Profile-heroText">
              <span className="Profile-heroBadge">
                <FiShield size={12} /> Verified Account
              </span>
              <h1>Welcome back, {user?.name || "Member"}</h1>
              <p>{user?.email}</p>
            </div>
          </div>

          <div className="Profile-heroStats">
            <div className="Profile-statPill">
              <strong>{addresses.length}</strong>
              <span>{addresses.length === 1 ? "Address" : "Addresses"}</span>
            </div>
            <div className="Profile-statPill">
              <strong>{orders.length}</strong>
              <span>{orders.length === 1 ? "Order" : "Orders"}</span>
            </div>
          </div>
        </header>

        <div className="Profile-layout">
          <AccountSidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onLogout={handleLogout}
          />

          {/* Main Content */}
          <div className="Profile-main">
            {feedback.text && (
              <div
                className={`Profile-alert ${
                  feedback.type === "error" ? "is-error" : "is-success"
                }`}
                role="alert"
              >
                <FiCheckCircle size={16} />
                <span>{feedback.text}</span>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="Profile-card">
                <h3>Saved Profile</h3>
                <p className="Profile-sub">Manage your personal account information.</p>

                <form className="Profile-form" onSubmit={handleSaveProfile}>
                  <div className="Profile-photoRow">
                    <div className="Profile-photoPreview">
                      {profileForm.profilePicture ? (
                        <img src={profileForm.profilePicture} alt="Profile preview" />
                      ) : (
                        <span>
                          {String(profileForm.name || user?.email || "U").charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="Profile-photoControls">
                      <label className="Profile-photoUploadBtn">
                        <FiCamera size={15} />
                        <span>{profileForm.profilePicture ? "Change Photo" : "Upload Photo"}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          hidden
                          onChange={(e) => {
                            handlePickAvatar(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      {profileForm.profilePicture && (
                        <button
                          type="button"
                          className="Profile-photoRemoveBtn"
                          onClick={handleRemoveAvatar}
                        >
                          Remove
                        </button>
                      )}
                      <small>JPG, PNG or WEBP (Max: 5MB)</small>
                    </div>
                  </div>

                  <label>
                    <span>Full Name *</span>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Enter your name..."
                    />
                  </label>
                  <label>
                    <span>Email Address</span>
                    <input type="email" value={user?.email || ""} disabled />
                  </label>
                  <label>
                    <span>Phone Number</span>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="Enter phone number..."
                    />
                  </label>
                  <button type="submit" className="Profile-submitBtn" disabled={profileBusy}>
                    {profileBusy ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </div>
            )}

            {activeTab === "address" && (
              <div className="Profile-card">
                <h3>Saved Addresses</h3>
                <p className="Profile-sub">Add or manage your delivery addresses.</p>

                <form className="Profile-addressForm" onSubmit={handleAddAddress}>
                  <div className="Profile-addrTypeTabs" role="tablist" aria-label="Address type">
                    {["Home", "Work"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        role="tab"
                        aria-selected={addressDraft.label === type}
                        className={addressDraft.label === type ? "is-active" : ""}
                        onClick={() => setAddressDraft((a) => ({ ...a, label: type }))}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  <div className="Profile-addressGrid">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={addressDraft.fullName}
                      onChange={(e) => setAddressDraft((a) => ({ ...a, fullName: e.target.value }))}
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={addressDraft.phone}
                      onChange={(e) => setAddressDraft((a) => ({ ...a, phone: e.target.value }))}
                    />
                    <input
                      type="text"
                      className="is-wide"
                      placeholder="House No, Street, Area *"
                      value={addressDraft.address}
                      onChange={(e) => setAddressDraft((a) => ({ ...a, address: e.target.value }))}
                    />
                    <input
                      type="text"
                      placeholder="City / District *"
                      value={addressDraft.city}
                      onChange={(e) => setAddressDraft((a) => ({ ...a, city: e.target.value }))}
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={addressDraft.state}
                      onChange={(e) => setAddressDraft((a) => ({ ...a, state: e.target.value }))}
                    />
                    <input
                      type="text"
                      placeholder="Pincode *"
                      value={addressDraft.pincode}
                      onChange={(e) => setAddressDraft((a) => ({ ...a, pincode: e.target.value }))}
                    />
                  </div>
                  <div className="Profile-addrFormActions">
                    <button type="submit" className="Profile-submitBtn" disabled={addressBusy}>
                      <FiPlus size={15} />{" "}
                      {addressBusy
                        ? "Saving..."
                        : editingAddressIdx !== null
                          ? "Save Changes"
                          : "Add Address"}
                    </button>
                    {editingAddressIdx !== null && (
                      <button
                        type="button"
                        className="Profile-addrCancelBtn"
                        onClick={resetAddressDraft}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                {addresses.length > 0 && (
                  <div className="Profile-addrFilterTabs" role="tablist" aria-label="Filter saved addresses">
                    {["All", "Home", "Work"].map((tab) => {
                      const count =
                        tab === "All"
                          ? addresses.length
                          : addresses.filter(
                              (a) => String(a.label || "Home").toLowerCase() === tab.toLowerCase()
                            ).length;
                      return (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={addressTab === tab}
                          className={addressTab === tab ? "is-active" : ""}
                          onClick={() => setAddressTab(tab)}
                        >
                          {tab} <span>{count}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="Profile-addressList">
                  {addresses.filter(
                    (a) =>
                      addressTab === "All" ||
                      String(a.label || "Home").toLowerCase() === addressTab.toLowerCase()
                  ).length === 0 ? (
                    <p className="Profile-emptyText">
                      {addresses.length === 0
                        ? "No saved addresses yet."
                        : `No ${addressTab} addresses saved yet.`}
                    </p>
                  ) : (
                    addresses
                      .map((addr, idx) => ({ addr, idx }))
                      .filter(
                        ({ addr }) =>
                          addressTab === "All" ||
                          String(addr.label || "Home").toLowerCase() === addressTab.toLowerCase()
                      )
                      .map(({ addr, idx }) => (
                        <div key={addr._id || idx} className="Profile-addressItem">
                          <div>
                            <span className="Profile-addrTag">{addr.label || "Home"}</span>
                            {addr.fullName && <strong>{addr.fullName}</strong>}
                            <p>
                              {addr.address}, {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                            {addr.phone && <small>Phone: {addr.phone}</small>}
                          </div>
                          <div className="Profile-addrActions">
                            <button
                              type="button"
                              className="Profile-addrEdit"
                              onClick={() => handleStartEditAddress(addr, idx)}
                              aria-label="Edit address"
                              title="Edit address"
                            >
                              <FiEdit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="Profile-addrDel"
                              onClick={() => handleDeleteAddress(idx)}
                              aria-label="Delete address"
                              title="Delete address"
                            >
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="Profile-card">
                <h3>My Orders</h3>
                <p className="Profile-sub">Track your placed orders and order history.</p>

                {ordersLoading ? (
                  <p className="Profile-emptyText">Loading orders...</p>
                ) : orders.length === 0 ? (
                  <div className="Profile-emptyBox">
                    <FiPackage size={32} />
                    <p>You haven&apos;t placed any orders yet.</p>
                    <button
                      type="button"
                      className="Profile-submitBtn"
                      onClick={() => navigate("/products")}
                    >
                      Browse Products
                    </button>
                  </div>
                ) : (
                  <div className="Profile-ordersList">
                    {orders.map((order) => {
                      const orderId = order._id || order.id;
                      const payStatus = order.paymentStatus || "Pending";
                      const orderStatus = order.status || "Pending";
                      const isPaid = payStatus === "Paid";
                      return (
                        <div
                          key={orderId}
                          className="Profile-orderItem Profile-orderItem--clickable"
                          role="button"
                          tabIndex={0}
                          onClick={() => navigate(`/order/${orderId}`)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              navigate(`/order/${orderId}`);
                            }
                          }}
                        >
                          <div className="Profile-orderHead">
                            <div className="Profile-orderTitle">
                              <strong>
                                {order.orderNumber || `Order #${String(orderId).slice(-6).toUpperCase()}`}
                              </strong>
                              <small>{fmtDate(order.createdAt)}</small>
                            </div>
                            <div className="Profile-orderBadges">
                              <span
                                className={`Profile-payStatus Profile-payStatus--${payStatus.toLowerCase()}`}
                              >
                                Payment: {payStatus}
                              </span>
                              <span
                                className={`Profile-orderStatus Profile-orderStatus--${orderStatus
                                  .toLowerCase()
                                  .replace(/\s+/g, "-")}`}
                              >
                                Order: {orderStatus}
                              </span>
                            </div>
                          </div>
                          <div className="Profile-orderItems">
                            {(order.items || []).map((item, idx) => (
                              <div key={idx} className="Profile-orderRow">
                                <div className="Profile-orderProd">
                                  {item.image ? (
                                    <img src={resolveProductImage(item.image)} alt={item.name} />
                                  ) : (
                                    <span className="Profile-orderThumbFallback">
                                      <FiPackage size={14} />
                                    </span>
                                  )}
                                  <span>
                                    {item.name} <em>× {item.quantity}</em>
                                  </span>
                                </div>
                                <b>{formatINR(item.price * item.quantity)}</b>
                              </div>
                            ))}
                          </div>
                          <div className="Profile-orderFoot">
                            <span>
                              Deliver to: {order.shippingAddress?.city || "—"}
                              {order.shippingAddress?.pincode
                                ? ` - ${order.shippingAddress.pincode}`
                                : ""}
                            </span>
                            <div className="Profile-orderFootRight">
                              {!isPaid && (
                                <button
                                  type="button"
                                  className="Profile-payNowBtn"
                                  disabled={retryingOrderId === orderId}
                                  onClick={(e) => handleRetryOrderPayment(e, order)}
                                >
                                  <FiCreditCard size={14} />
                                  {retryingOrderId === orderId
                                    ? "Opening..."
                                    : payStatus === "Failed"
                                    ? "Retry Pay"
                                    : "Pay Now"}
                                </button>
                              )}
                              <strong>Total: {formatINR(order.total)}</strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "password" && (
              <div className="Profile-card">
                <h3>Reset Password</h3>
                <p className="Profile-sub">Update your account password securely.</p>

                <form className="Profile-form" onSubmit={handleResetPassword}>
                  <label>
                    <span>Current Password *</span>
                    <input
                      type="password"
                      value={pwdForm.currentPassword}
                      onChange={(e) => setPwdForm((f) => ({ ...f, currentPassword: e.target.value }))}
                      placeholder="Enter current password..."
                    />
                  </label>
                  <label>
                    <span>New Password *</span>
                    <input
                      type="password"
                      value={pwdForm.newPassword}
                      onChange={(e) => setPwdForm((f) => ({ ...f, newPassword: e.target.value }))}
                      placeholder="Minimum 6 characters..."
                    />
                  </label>
                  <label>
                    <span>Confirm New Password *</span>
                    <input
                      type="password"
                      value={pwdForm.confirmPassword}
                      onChange={(e) => setPwdForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                      placeholder="Re-enter new password..."
                    />
                  </label>
                  <button type="submit" className="Profile-submitBtn" disabled={pwdBusy}>
                    {pwdBusy ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
