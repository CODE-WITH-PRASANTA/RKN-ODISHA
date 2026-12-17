import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import leftBannerImg from "../../assets/logo.png";
import { setStoredUser } from "../../utils/shopStore";
import "../AccountLogin/AccountLogin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const AccountSignup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateSignupForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }
    if (formData.phone.trim() && !/^[0-9+\-\s()]{7,15}$/.test(formData.phone.trim())) {
      newErrors.phone = "Please enter a valid phone number";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (statusMessage.text) {
      setStatusMessage({ type: "", text: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateSignupForm()) return;

    setIsSubmitting(true);
    setStatusMessage({ type: "", text: "" });

    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Unable to create account");
      }

      if (json.user) {
        setStoredUser(json.user);
      }

      setStatusMessage({
        type: "success",
        text: "Account created successfully! Redirecting to your profile...",
      });

      setTimeout(() => {
        navigate("/profile");
      }, 900);
    } catch (error) {
      setStatusMessage({
        type: "error",
        text: error?.message || "Signup failed. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="AccountLogin-wrapper">
      <div className="AccountLogin-bg-circle AccountLogin-bg-circle--top-left" />
      <div className="AccountLogin-bg-circle AccountLogin-bg-circle--bottom-right" />
      <div className="AccountLogin-bg-dot AccountLogin-bg-dot--left" />
      <div className="AccountLogin-bg-dot AccountLogin-bg-dot--right" />

      <div className="AccountLogin-card">
        {/* Left Brand Showcase Panel */}
        <div
          className="AccountLogin-left"
          style={{ backgroundImage: `url(${leftBannerImg})` }}
        >
          <div className="AccountLogin-left-overlay" />

          <div className="AccountLogin-left-content">
            <div className="AccountLogin-brand-badge">
              <div className="AccountLogin-brand-circle">
                <span>RKN</span>
              </div>
              <span className="AccountLogin-brand-pill">Odisha</span>
            </div>

            <div className="AccountLogin-hero-text">
              <h2 className="AccountLogin-welcome-title">Join RKN Odisha!</h2>
              <p className="AccountLogin-welcome-subtitle">
                Create your free account to unlock breaking alerts, saved stories, and fast checkout.
              </p>
            </div>

            <ul className="AccountLogin-benefits">
              <li className="AccountLogin-benefit-item">
                <CheckCircle2 size={18} className="AccountLogin-benefit-icon" />
                <span>Personalized Odisha News Feed</span>
              </li>
              <li className="AccountLogin-benefit-item">
                <CheckCircle2 size={18} className="AccountLogin-benefit-icon" />
                <span>Track Orders &amp; Saved Bookmarks</span>
              </li>
              <li className="AccountLogin-benefit-item">
                <CheckCircle2 size={18} className="AccountLogin-benefit-icon" />
                <span>One-Click Fast Checkout</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Signup Form Panel */}
        <div className="AccountLogin-right">
          <div className="AccountLogin-form-container">
            <div className="AccountLogin-header">
              <div className="AccountLogin-header-top">
                <div className="AccountLogin-avatar-icon">
                  <UserPlus size={22} />
                </div>
                <h1 className="AccountLogin-title">Create Account</h1>
              </div>
              <p className="AccountLogin-subtitle">
                Enter your details below to create your RKN Odisha account
              </p>
            </div>

            {statusMessage.text && (
              <div
                className={`AccountLogin-alert ${
                  statusMessage.type === "success"
                    ? "AccountLogin-alert--success"
                    : "AccountLogin-alert--error"
                }`}
                role="alert"
              >
                {statusMessage.type === "success" ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertCircle size={18} />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <form
              className="AccountLogin-form"
              onSubmit={handleSubmit}
              noValidate
            >
              {/* Full Name */}
              <div className="AccountLogin-field-group">
                <div
                  className={`AccountLogin-input-box ${
                    errors.name ? "AccountLogin-input-box--error" : ""
                  }`}
                >
                  <span className="AccountLogin-input-icon">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    className="AccountLogin-input"
                    autoComplete="name"
                    aria-label="Full Name"
                  />
                </div>
                {errors.name && (
                  <span className="AccountLogin-error-text">{errors.name}</span>
                )}
              </div>

              {/* Email */}
              <div className="AccountLogin-field-group">
                <div
                  className={`AccountLogin-input-box ${
                    errors.email ? "AccountLogin-input-box--error" : ""
                  }`}
                >
                  <span className="AccountLogin-input-icon">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email Address"
                    className="AccountLogin-input"
                    autoComplete="email"
                    aria-label="Email Address"
                  />
                </div>
                {errors.email && (
                  <span className="AccountLogin-error-text">{errors.email}</span>
                )}
              </div>

              {/* Phone (Optional) */}
              <div className="AccountLogin-field-group">
                <div
                  className={`AccountLogin-input-box ${
                    errors.phone ? "AccountLogin-input-box--error" : ""
                  }`}
                >
                  <span className="AccountLogin-input-icon">
                    <Phone size={18} />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone Number (Optional)"
                    className="AccountLogin-input"
                    autoComplete="tel"
                    aria-label="Phone Number"
                  />
                </div>
                {errors.phone && (
                  <span className="AccountLogin-error-text">{errors.phone}</span>
                )}
              </div>

              {/* Password */}
              <div className="AccountLogin-field-group">
                <div
                  className={`AccountLogin-input-box ${
                    errors.password ? "AccountLogin-input-box--error" : ""
                  }`}
                >
                  <span className="AccountLogin-input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password (min. 6 characters)"
                    className="AccountLogin-input"
                    autoComplete="new-password"
                    aria-label="Password"
                  />
                  <button
                    type="button"
                    className="AccountLogin-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="AccountLogin-error-text">{errors.password}</span>
                )}
              </div>

              {/* Confirm Password */}
              <div className="AccountLogin-field-group">
                <div
                  className={`AccountLogin-input-box ${
                    errors.confirmPassword ? "AccountLogin-input-box--error" : ""
                  }`}
                >
                  <span className="AccountLogin-input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm Password"
                    className="AccountLogin-input"
                    autoComplete="new-password"
                    aria-label="Confirm Password"
                  />
                  <button
                    type="button"
                    className="AccountLogin-eye-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="AccountLogin-error-text">
                    {errors.confirmPassword}
                  </span>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="AccountLogin-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="AccountLogin-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={18} />
                    <span>Sign Up</span>
                  </>
                )}
              </button>
            </form>

            {/* Footer Login Prompt */}
            <p className="AccountLogin-register-prompt" style={{ marginTop: "18px" }}>
              Already have an account?{" "}
              <Link to="/login" className="AccountLogin-register-link">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSignup;
