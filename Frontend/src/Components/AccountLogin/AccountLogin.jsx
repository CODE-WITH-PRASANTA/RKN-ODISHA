import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import leftBannerImg from "../../assets/logo.png";
import { setStoredUser } from "../../utils/shopStore";
import "./AccountLogin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const AccountLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || "/profile";

  // View state: "login" | "forgot-email" | "forgot-otp" | "forgot-reset"
  const [authView, setAuthView] = useState("login");

  // Login state
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState("");

  // Forgot Password state
  const [forgotData, setForgotData] = useState({
    email: "",
    otp: ["", "", "", "", "", ""],
    newPassword: "",
    confirmPassword: "",
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotErrors, setForgotErrors] = useState({});
  const [resendTimer, setResendTimer] = useState(0);

  // Load remembered email if saved earlier
  useEffect(() => {
    const savedEmail = localStorage.getItem("rkn_remembered_email");
    if (savedEmail) {
      setFormData((prev) => ({
        ...prev,
        email: savedEmail,
        rememberMe: true,
      }));
    }
  }, []);

  // OTP resend countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // =========================================================================
  // Login Handlers
  // =========================================================================
  const validateLoginForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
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
    if (!validateLoginForm()) return;

    setIsSubmitting(true);
    setStatusMessage({ type: "", text: "" });

    try {
      if (formData.rememberMe) {
        localStorage.setItem("rkn_remembered_email", formData.email.trim());
      } else {
        localStorage.removeItem("rkn_remembered_email");
      }

      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Invalid email or password. Please try again.");
      }

      if (json.user) {
        setStoredUser(json.user);
      }

      setStatusMessage({
        type: "success",
        text: "Login successful! Redirecting to your account...",
      });

      setTimeout(() => {
        navigate(redirectTarget);
      }, 900);
    } catch (error) {
      setStatusMessage({
        type: "error",
        text:
          error?.message ||
          "Invalid email or password. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

  const handleSocialLogin = (provider) => {
    if (provider !== "Google") return;
    setStatusMessage({ type: "", text: "" });

    if (!GOOGLE_CLIENT_ID) {
      setStatusMessage({
        type: "error",
        text: "Google Client ID is not configured in Frontend/.env.",
      });
      return;
    }

    const googleOAuth = window.google?.accounts?.oauth2;
    if (!googleOAuth) {
      setStatusMessage({
        type: "error",
        text: "Google Sign-In is still loading. Please try again in a moment.",
      });
      return;
    }

    setSocialLoading("Google");

    try {
      const tokenClient = googleOAuth.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        callback: async (tokenResponse) => {
          if (tokenResponse?.error || !tokenResponse?.access_token) {
            setSocialLoading("");
            setStatusMessage({
              type: "error",
              text:
                tokenResponse?.error === "access_denied"
                  ? "Google sign-in was cancelled."
                  : "Unable to sign in with Google. Please try again.",
            });
            return;
          }

          try {
            const res = await fetch(`${API_BASE}/auth/google`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ accessToken: tokenResponse.access_token }),
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok || !json?.success) {
              throw new Error(json?.message || "Google sign-in failed.");
            }

            if (json.user) setStoredUser(json.user);
            setStatusMessage({
              type: "success",
              text: `Welcome${json.user?.name ? `, ${json.user.name}` : ""}! Redirecting...`,
            });
            setTimeout(() => {
              navigate(redirectTarget, { replace: true });
            }, 600);
          } catch (err) {
            setStatusMessage({
              type: "error",
              text: err.message || "Unable to complete Google sign-in.",
            });
          } finally {
            setSocialLoading("");
          }
        },
        error_callback: () => {
          setSocialLoading("");
          setStatusMessage({
            type: "error",
            text: "Google sign-in popup was closed before completing.",
          });
        },
      });

      tokenClient.requestAccessToken({ prompt: "select_account" });
    } catch {
      setSocialLoading("");
      setStatusMessage({
        type: "error",
        text: "Unable to launch Google Sign-In. Please try again.",
      });
    }
  };

  // =========================================================================
  // Forgot Password Handlers
  // =========================================================================
  const openForgotPassword = () => {
    setStatusMessage({ type: "", text: "" });
    setErrors({});
    setForgotErrors({});
    setForgotData({
      email: formData.email || "",
      otp: ["", "", "", "", "", ""],
      newPassword: "",
      confirmPassword: "",
    });
    setAuthView("forgot-email");
  };

  const backToLogin = () => {
    setStatusMessage({ type: "", text: "" });
    setErrors({});
    setForgotErrors({});
    setAuthView("login");
  };

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!forgotData.email.trim()) {
      newErrors.email = "Please enter your registered email address";
    } else if (!emailRegex.test(forgotData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    setForgotErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    setStatusMessage({ type: "", text: "" });

    try {
      // Simulated API call (Replace with your send-otp endpoint)
      await new Promise((resolve) => setTimeout(resolve, 900));

      setResendTimer(30);
      setAuthView("forgot-otp");
      setStatusMessage({
        type: "success",
        text: `6-digit verification code sent to ${forgotData.email.trim()}`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Failed to send verification code. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const updatedOtp = [...forgotData.otp];
    updatedOtp[index] = digit;
    setForgotData((prev) => ({ ...prev, otp: updatedOtp }));

    if (forgotErrors.otp) {
      setForgotErrors((prev) => ({ ...prev, otp: "" }));
    }

    if (digit && index < 5) {
      const nextInput = document.getElementById(`AccountLogin-otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !forgotData.otp[index] && index > 0) {
      const prevInput = document.getElementById(`AccountLogin-otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;

    const updatedOtp = ["", "", "", "", "", ""];
    pasted.split("").forEach((char, idx) => {
      updatedOtp[idx] = char;
    });
    setForgotData((prev) => ({ ...prev, otp: updatedOtp }));

    const focusIdx = Math.min(pasted.length, 5);
    const targetInput = document.getElementById(`AccountLogin-otp-${focusIdx}`);
    if (targetInput) targetInput.focus();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpCode = forgotData.otp.join("");

    if (otpCode.length < 6) {
      setForgotErrors({ otp: "Please enter the complete 6-digit code" });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage({ type: "", text: "" });

    try {
      // Simulated OTP verification (Replace with your verify-otp endpoint)
      await new Promise((resolve) => setTimeout(resolve, 850));

      setAuthView("forgot-reset");
      setStatusMessage({
        type: "success",
        text: "Code verified! Create your new password below.",
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Invalid or expired OTP. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0 || isSubmitting) return;
    setIsSubmitting(true);
    setStatusMessage({ type: "", text: "" });

    try {
      await new Promise((resolve) => setTimeout(resolve, 750));
      setForgotData((prev) => ({ ...prev, otp: ["", "", "", "", "", ""] }));
      setResendTimer(30);
      setStatusMessage({
        type: "success",
        text: `A new verification code was sent to ${forgotData.email.trim()}`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!forgotData.newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (forgotData.newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
    }

    if (!forgotData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password";
    } else if (forgotData.newPassword !== forgotData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setForgotErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    setStatusMessage({ type: "", text: "" });

    try {
      // Simulated password update API (Replace with your reset-password endpoint)
      await new Promise((resolve) => setTimeout(resolve, 950));

      setFormData((prev) => ({
        ...prev,
        email: forgotData.email.trim(),
        password: "",
      }));
      setAuthView("login");
      setStatusMessage({
        type: "success",
        text: "Password updated successfully! Please login with your new password.",
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Could not reset password. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="AccountLogin-wrapper">
      {/* Decorative soft background circles */}
      <div className="AccountLogin-bg-circle AccountLogin-bg-circle--top-left" />
      <div className="AccountLogin-bg-circle AccountLogin-bg-circle--bottom-right" />
      <div className="AccountLogin-bg-dot AccountLogin-bg-dot--left" />
      <div className="AccountLogin-bg-dot AccountLogin-bg-dot--right" />

      <div className="AccountLogin-card">
        {/* LEFT PANEL */}
        <div
          className="AccountLogin-left"
          style={{ backgroundImage: `url(${leftBannerImg})` }}
        >
          <div className="AccountLogin-left-overlay" />

          <div className="AccountLogin-left-content">
            {/* Brand Badge */}
            <div className="AccountLogin-brand">
              <div className="AccountLogin-brand-orb">
                <span>RKN</span>
              </div>
              <div className="AccountLogin-brand-tag">Odisha</div>
            </div>

            {/* Welcome Copy */}
            <div className="AccountLogin-hero-text">
              <h1 className="AccountLogin-welcome-title">Welcome Back!</h1>
              <p className="AccountLogin-welcome-subtitle">
                Sign in to your account and continue your journey with us.
              </p>
            </div>

            {/* Feature Checklist */}
            <ul className="AccountLogin-features">
              <li className="AccountLogin-feature-item">
                <span className="AccountLogin-feature-icon">
                  <CheckCircle2 size={15} strokeWidth={2.6} />
                </span>
                <span>Track Your Orders</span>
              </li>
              <li className="AccountLogin-feature-item">
                <span className="AccountLogin-feature-icon">
                  <CheckCircle2 size={15} strokeWidth={2.6} />
                </span>
                <span>Manage Your Account</span>
              </li>
              <li className="AccountLogin-feature-item">
                <span className="AccountLogin-feature-icon">
                  <CheckCircle2 size={15} strokeWidth={2.6} />
                </span>
                <span>Enjoy Faster Checkout</span>
              </li>
            </ul>
          </div>

          {/* Bottom White Wave */}
          <div className="AccountLogin-left-wave" aria-hidden="true">
            <svg
              viewBox="0 0 500 95"
              preserveAspectRatio="none"
              className="AccountLogin-wave-svg"
            >
              <path
                d="M0,25 C120,90 260,85 500,15 L500,95 L0,95 Z"
                fill="#ffffff"
              />
            </svg>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="AccountLogin-right">
          <div className="AccountLogin-right-inner">
            {/* ============================================================
                VIEW 1: ACCOUNT LOGIN
               ============================================================ */}
            {authView === "login" && (
              <>
                <div className="AccountLogin-header">
                  <div className="AccountLogin-header-top">
                    <div
                      className="AccountLogin-avatar-badge"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="AccountLogin-avatar-icon"
                      >
                        <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z" />
                      </svg>
                    </div>
                    <h2 className="AccountLogin-title">Account Login</h2>
                  </div>
                  <p className="AccountLogin-subtitle">
                    Enter your email and password to login
                  </p>
                </div>

                {statusMessage.text && (
                  <div
                    className={`AccountLogin-alert AccountLogin-alert--${statusMessage.type}`}
                    role="alert"
                  >
                    {statusMessage.type === "success" ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <AlertCircle size={17} />
                    )}
                    <span>{statusMessage.text}</span>
                  </div>
                )}

                <form
                  className="AccountLogin-form"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  {/* Email Input */}
                  <div className="AccountLogin-field-group">
                    <div
                      className={`AccountLogin-input-box ${
                        errors.email ? "AccountLogin-input-box--error" : ""
                      }`}
                    >
                      <span className="AccountLogin-input-icon">
                        <Mail size={18} strokeWidth={1.9} />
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
                      <span className="AccountLogin-error-text">
                        {errors.email}
                      </span>
                    )}
                  </div>

                  {/* Password Input */}
                  <div className="AccountLogin-field-group">
                    <div
                      className={`AccountLogin-input-box ${
                        errors.password ? "AccountLogin-input-box--error" : ""
                      }`}
                    >
                      <span className="AccountLogin-input-icon">
                        <Lock size={18} strokeWidth={1.9} />
                      </span>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Password"
                        className="AccountLogin-input"
                        autoComplete="current-password"
                        aria-label="Password"
                      />
                      <button
                        type="button"
                        className="AccountLogin-eye-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={18} strokeWidth={1.9} />
                        ) : (
                          <Eye size={18} strokeWidth={1.9} />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <span className="AccountLogin-error-text">
                        {errors.password}
                      </span>
                    )}
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="AccountLogin-options">
                    <label className="AccountLogin-remember">
                      <input
                        type="checkbox"
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                        className="AccountLogin-checkbox"
                      />
                      <span className="AccountLogin-checkbox-custom" />
                      <span className="AccountLogin-remember-text">
                        Remember Me
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={openForgotPassword}
                      className="AccountLogin-forgot-btn"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="AccountLogin-submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={19} className="AccountLogin-spin" />
                        <span>Logging in...</span>
                      </>
                    ) : (
                      <>
                        <LogIn size={19} strokeWidth={2.2} />
                        <span>Login</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="AccountLogin-divider">
                  <span className="AccountLogin-divider-line" />
                  <span className="AccountLogin-divider-text">or</span>
                  <span className="AccountLogin-divider-line" />
                </div>

                {/* Social Buttons */}
                <div className="AccountLogin-socials" style={{ gridTemplateColumns: "1fr" }}>
                  <button
                    type="button"
                    className="AccountLogin-social-btn"
                    onClick={() => handleSocialLogin("Google")}
                    disabled={Boolean(socialLoading)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="AccountLogin-social-icon"
                      aria-hidden="true"
                    >
                      <path
                        fill="#EA4335"
                        d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.79 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.91 6.16-4.91z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.86 3c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                    </svg>
                    <span>
                      {socialLoading === "Google"
                        ? "Connecting..."
                        : "Continue with Google"}
                    </span>
                  </button>
                </div>

                {/* Footer Register Prompt */}
                <p className="AccountLogin-register-prompt">
                  Don&apos;t have an account?{" "}
                  <Link to="/signup" className="AccountLogin-register-link">
                    Sign Up
                  </Link>
                </p>
              </>
            )}

            {/* ============================================================
                VIEW 2: FORGOT PASSWORD - STEP 1 (ENTER EMAIL)
               ============================================================ */}
            {authView === "forgot-email" && (
              <div className="AccountLogin-recovery-view">
                <button
                  type="button"
                  onClick={backToLogin}
                  className="AccountLogin-back-btn"
                >
                  <ArrowLeft size={16} />
                  <span>Back to Login</span>
                </button>

                <div className="AccountLogin-header">
                  <div className="AccountLogin-header-top">
                    <div className="AccountLogin-avatar-badge">
                      <KeyRound size={24} />
                    </div>
                    <h2 className="AccountLogin-title">Forgot Password?</h2>
                  </div>
                  <p className="AccountLogin-subtitle AccountLogin-subtitle--center">
                    Enter your registered email address and we&apos;ll send you a
                    6-digit verification code.
                  </p>
                </div>

                {statusMessage.text && (
                  <div
                    className={`AccountLogin-alert AccountLogin-alert--${statusMessage.type}`}
                    role="alert"
                  >
                    {statusMessage.type === "success" ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <AlertCircle size={17} />
                    )}
                    <span>{statusMessage.text}</span>
                  </div>
                )}

                <form
                  className="AccountLogin-form"
                  onSubmit={handleSendResetOtp}
                  noValidate
                >
                  <div className="AccountLogin-field-group">
                    <div
                      className={`AccountLogin-input-box ${
                        forgotErrors.email
                          ? "AccountLogin-input-box--error"
                          : ""
                      }`}
                    >
                      <span className="AccountLogin-input-icon">
                        <Mail size={18} strokeWidth={1.9} />
                      </span>
                      <input
                        type="email"
                        value={forgotData.email}
                        onChange={(e) => {
                          setForgotData((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }));
                          if (forgotErrors.email) {
                            setForgotErrors((prev) => ({ ...prev, email: "" }));
                          }
                        }}
                        placeholder="Registered Email Address"
                        className="AccountLogin-input"
                        autoFocus
                      />
                    </div>
                    {forgotErrors.email && (
                      <span className="AccountLogin-error-text">
                        {forgotErrors.email}
                      </span>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="AccountLogin-submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={19} className="AccountLogin-spin" />
                        <span>Sending Code...</span>
                      </>
                    ) : (
                      <span>Send Verification Code</span>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* ============================================================
                VIEW 3: FORGOT PASSWORD - STEP 2 (VERIFY 6-DIGIT OTP)
               ============================================================ */}
            {authView === "forgot-otp" && (
              <div className="AccountLogin-recovery-view">
                <button
                  type="button"
                  onClick={() => {
                    setStatusMessage({ type: "", text: "" });
                    setAuthView("forgot-email");
                  }}
                  className="AccountLogin-back-btn"
                >
                  <ArrowLeft size={16} />
                  <span>Change Email</span>
                </button>

                <div className="AccountLogin-header">
                  <div className="AccountLogin-header-top">
                    <div className="AccountLogin-avatar-badge">
                      <ShieldCheck size={25} />
                    </div>
                    <h2 className="AccountLogin-title">Verify OTP</h2>
                  </div>
                  <p className="AccountLogin-subtitle AccountLogin-subtitle--center">
                    Enter the 6-digit code sent to{" "}
                    <strong>{forgotData.email}</strong>
                  </p>
                </div>

                {statusMessage.text && (
                  <div
                    className={`AccountLogin-alert AccountLogin-alert--${statusMessage.type}`}
                    role="alert"
                  >
                    {statusMessage.type === "success" ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <AlertCircle size={17} />
                    )}
                    <span>{statusMessage.text}</span>
                  </div>
                )}

                <form
                  className="AccountLogin-form"
                  onSubmit={handleVerifyOtp}
                  noValidate
                >
                  <div className="AccountLogin-field-group">
                    <div
                      className="AccountLogin-otp-row"
                      onPaste={handleOtpPaste}
                    >
                      {forgotData.otp.map((digit, index) => (
                        <input
                          key={index}
                          id={`AccountLogin-otp-${index}`}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) =>
                            handleOtpChange(index, e.target.value)
                          }
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          className={`AccountLogin-otp-input ${
                            forgotErrors.otp
                              ? "AccountLogin-otp-input--error"
                              : ""
                          }`}
                          aria-label={`Digit ${index + 1}`}
                        />
                      ))}
                    </div>
                    {forgotErrors.otp && (
                      <span className="AccountLogin-error-text AccountLogin-error-text--center">
                        {forgotErrors.otp}
                      </span>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="AccountLogin-submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={19} className="AccountLogin-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <span>Verify &amp; Continue</span>
                    )}
                  </button>

                  <div className="AccountLogin-resend-row">
                    <span>Didn&apos;t receive the code?</span>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendTimer > 0 || isSubmitting}
                      className="AccountLogin-resend-btn"
                    >
                      {resendTimer > 0
                        ? `Resend in ${resendTimer}s`
                        : "Resend Code"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ============================================================
                VIEW 4: FORGOT PASSWORD - STEP 3 (CREATE NEW PASSWORD)
               ============================================================ */}
            {authView === "forgot-reset" && (
              <div className="AccountLogin-recovery-view">
                <button
                  type="button"
                  onClick={backToLogin}
                  className="AccountLogin-back-btn"
                >
                  <ArrowLeft size={16} />
                  <span>Back to Login</span>
                </button>

                <div className="AccountLogin-header">
                  <div className="AccountLogin-header-top">
                    <div className="AccountLogin-avatar-badge">
                      <Lock size={24} />
                    </div>
                    <h2 className="AccountLogin-title">Reset Password</h2>
                  </div>
                  <p className="AccountLogin-subtitle AccountLogin-subtitle--center">
                    Set a strong new password for your account
                  </p>
                </div>

                {statusMessage.text && (
                  <div
                    className={`AccountLogin-alert AccountLogin-alert--${statusMessage.type}`}
                    role="alert"
                  >
                    {statusMessage.type === "success" ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <AlertCircle size={17} />
                    )}
                    <span>{statusMessage.text}</span>
                  </div>
                )}

                <form
                  className="AccountLogin-form"
                  onSubmit={handleResetPassword}
                  noValidate
                >
                  {/* New Password */}
                  <div className="AccountLogin-field-group">
                    <div
                      className={`AccountLogin-input-box ${
                        forgotErrors.newPassword
                          ? "AccountLogin-input-box--error"
                          : ""
                      }`}
                    >
                      <span className="AccountLogin-input-icon">
                        <Lock size={18} strokeWidth={1.9} />
                      </span>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={forgotData.newPassword}
                        onChange={(e) => {
                          setForgotData((prev) => ({
                            ...prev,
                            newPassword: e.target.value,
                          }));
                          if (forgotErrors.newPassword) {
                            setForgotErrors((prev) => ({
                              ...prev,
                              newPassword: "",
                            }));
                          }
                        }}
                        placeholder="New Password"
                        className="AccountLogin-input"
                      />
                      <button
                        type="button"
                        className="AccountLogin-eye-btn"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={
                          showNewPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showNewPassword ? (
                          <EyeOff size={18} strokeWidth={1.9} />
                        ) : (
                          <Eye size={18} strokeWidth={1.9} />
                        )}
                      </button>
                    </div>
                    {forgotErrors.newPassword && (
                      <span className="AccountLogin-error-text">
                        {forgotErrors.newPassword}
                      </span>
                    )}
                  </div>

                  {/* Confirm New Password */}
                  <div className="AccountLogin-field-group">
                    <div
                      className={`AccountLogin-input-box ${
                        forgotErrors.confirmPassword
                          ? "AccountLogin-input-box--error"
                          : ""
                      }`}
                    >
                      <span className="AccountLogin-input-icon">
                        <Lock size={18} strokeWidth={1.9} />
                      </span>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={forgotData.confirmPassword}
                        onChange={(e) => {
                          setForgotData((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value,
                          }));
                          if (forgotErrors.confirmPassword) {
                            setForgotErrors((prev) => ({
                              ...prev,
                              confirmPassword: "",
                            }));
                          }
                        }}
                        placeholder="Confirm New Password"
                        className="AccountLogin-input"
                      />
                      <button
                        type="button"
                        className="AccountLogin-eye-btn"
                        onClick={() =>
                          setShowConfirmPassword((prev) => !prev)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} strokeWidth={1.9} />
                        ) : (
                          <Eye size={18} strokeWidth={1.9} />
                        )}
                      </button>
                    </div>
                    {forgotErrors.confirmPassword && (
                      <span className="AccountLogin-error-text">
                        {forgotErrors.confirmPassword}
                      </span>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="AccountLogin-submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={19} className="AccountLogin-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <span>Update Password</span>
                    )}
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

export default AccountLogin;