
import React, { useState, useEffect } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import "./AccountLogin.css";

const AccountLogin = ({ isOpen, onClose }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [mode, setMode] = useState("login");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Connect your backend login/register API here.
    console.log({
      ...formData,
      rememberMe,
      mode,
    });
  };

  return (
    <div className="AccountLogin-overlay" onMouseDown={onClose}>
      <div
        className="AccountLogin-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          className="AccountLogin-close"
          onClick={onClose}
          aria-label="Close login popup"
        >
          <X size={25} />
        </button>

        <div className="AccountLogin-content">
          <h2 className="AccountLogin-title">
            {mode === "login"
              ? "Log in"
              : mode === "signup"
              ? "Sign up"
              : "Forgot Password"}
          </h2>

          <p className="AccountLogin-subtitle">
            {mode === "login"
              ? "Welcome back! Please enter your details."
              : mode === "signup"
              ? "Create your account to get started."
              : "Enter your email to reset your password."}
          </p>

          <form onSubmit={handleSubmit} className="AccountLogin-form">

            {mode === "signup" && (
              <input
                type="text"
                name="name"
                placeholder="Your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            )}

            <input
              type="email"
              name="email"
              placeholder="Your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            {mode !== "forgot" && (
              <div className="AccountLogin-password">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            )}

            {mode === "login" && (
              <div className="AccountLogin-options">
                <label>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me?</span>
                </label>

                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                >
                  Forgot password
                </button>
              </div>
            )}

            <button type="submit" className="AccountLogin-submit">
              {mode === "login"
                ? "Log in"
                : mode === "signup"
                ? "Create Account"
                : "Send Reset Link"}
            </button>
          </form>

          <div className="AccountLogin-divider">
            <span></span>
            OR
            <span></span>
          </div>

          <div className="AccountLogin-socials">
            <button type="button" aria-label="Google login">G</button>
            <button type="button" aria-label="Facebook login">f</button>
            <button type="button" aria-label="X login">𝕏</button>
          </div>

          <div className="AccountLogin-bottom">
            {mode === "login" ? (
              <>
                Have no account yet?
                <button onClick={() => setMode("signup")}>
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?
                <button onClick={() => setMode("login")}>
                  Log in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountLogin;
