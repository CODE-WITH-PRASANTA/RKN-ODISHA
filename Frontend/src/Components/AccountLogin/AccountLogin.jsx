import React, { useState, useEffect } from 'react';
import './AccountLogin.css';

const AccountLogin = ({
  isOpen: controlledIsOpen,
  initialView = 'login',
  onClose,
  showTrigger = false,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof controlledIsOpen === 'boolean';
  const isOpen = isControlled ? controlledIsOpen : internalOpen;

  const [view, setView] = useState(initialView); // 'login' | 'forgot' | 'signup'
  const [isClosing, setIsClosing] = useState(false);
  const [isViewTransitioning, setIsViewTransitioning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    isRobotChecked: false,
    rememberMe: false,
  });

  // Sync view whenever parent opens the modal with a specific tab ('login' or 'signup')
  useEffect(() => {
    if (isOpen) {
      setView(initialView);
      setStatusMessage('');
      setIsClosing(false);
    }
  }, [isOpen, initialView]);

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleOpenModal = (targetView = 'login') => {
    setView(targetView);
    setStatusMessage('');
    setIsClosing(false);
    if (!isControlled) {
      setInternalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsClosing(true);
    setTimeout(() => {
      if (!isControlled) {
        setInternalOpen(false);
      }
      if (onClose) {
        onClose();
      }
      setIsClosing(false);
      setStatusMessage('');
      setFormData({
        email: '',
        password: '',
        name: '',
        isRobotChecked: false,
        rememberMe: false,
      });
    }, 320); // Matches CSS slide-up exit duration
  };

  const handleSwitchView = (targetView) => {
    setIsViewTransitioning(true);
    setStatusMessage('');
    setTimeout(() => {
      setView(targetView);
      setIsViewTransitioning(false);
    }, 180);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleGoogleLogin = () => {
    setIsSubmitting(true);
    setStatusMessage('Connecting with Google...');
    setTimeout(() => {
      setIsSubmitting(false);
      setStatusMessage('Signed in with Google!');
      setTimeout(() => {
        handleCloseModal();
      }, 850);
    }, 900);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (view === 'forgot' && !formData.isRobotChecked) {
      setStatusMessage('Please confirm you are not a robot.');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage('');

    setTimeout(() => {
      setIsSubmitting(false);
      if (view === 'login') {
        setStatusMessage('Welcome back! Logging in...');
      } else if (view === 'forgot') {
        setStatusMessage('Password reset link sent to your email!');
      } else {
        setStatusMessage('Account created successfully!');
      }

      setTimeout(() => {
        handleCloseModal();
      }, 950);
    }, 900);
  };

  return (
    <>
      {/* Optional Standalone Trigger Button */}
      {showTrigger && (
        <button
          type="button"
          className="AccountLogin-trigger-btn"
          onClick={() => handleOpenModal('login')}
          aria-label="Open Account Login"
          title="Account"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="10" r="3" />
            <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
          </svg>
        </button>
      )}

      {/* Modal Overlay & Card */}
      {isOpen && (
        <div
          className={`AccountLogin-overlay ${
            isClosing ? 'AccountLogin-overlay--closing' : ''
          }`}
          onClick={handleCloseModal}
        >
          <div
            className={`AccountLogin-modal ${
              isClosing ? 'AccountLogin-modal--closing' : ''
            }`}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Close Button */}
            <button
              type="button"
              className="AccountLogin-close-btn"
              onClick={handleCloseModal}
              aria-label="Close modal"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Smoothly Animated Inner Content */}
            <div
              className={`AccountLogin-content ${
                isViewTransitioning ? 'AccountLogin-content--fading' : ''
              }`}
            >
              {/* VIEW 1: LOGIN */}
              {view === 'login' && (
                <>
                  <h2 className="AccountLogin-title">Log in</h2>

                  <button
                    type="button"
                    className="AccountLogin-google-btn"
                    onClick={handleGoogleLogin}
                    disabled={isSubmitting}
                  >
                    <svg width="18" height="18" viewBox="0 0 48 48">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <div className="AccountLogin-divider">
                    <span>or</span>
                  </div>

                  <form className="AccountLogin-form" onSubmit={handleSubmit}>
                    <div className="AccountLogin-input-group">
                      <input
                        type="email"
                        name="email"
                        className="AccountLogin-input"
                        placeholder="Your email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="AccountLogin-input-group">
                      <input
                        type="password"
                        name="password"
                        className="AccountLogin-input"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="AccountLogin-options">
                      <label className="AccountLogin-checkbox-label">
                        <input
                          type="checkbox"
                          name="rememberMe"
                          checked={formData.rememberMe}
                          onChange={handleInputChange}
                        />
                        <span>Remember me</span>
                      </label>

                      <button
                        type="button"
                        className="AccountLogin-link-btn"
                        onClick={() => handleSwitchView('forgot')}
                      >
                        Forgot password?
                      </button>
                    </div>

                    {statusMessage && (
                      <p className="AccountLogin-status">{statusMessage}</p>
                    )}

                    <button
                      type="submit"
                      className="AccountLogin-submit-btn"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Logging in...' : 'Log in'}
                    </button>
                  </form>

                  <p className="AccountLogin-footer-text">
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      className="AccountLogin-link-btn AccountLogin-link-btn--red"
                      onClick={() => handleSwitchView('signup')}
                    >
                      Sign up
                    </button>
                  </p>
                </>
              )}

              {/* VIEW 2: RESET PASSWORD */}
              {view === 'forgot' && (
                <>
                  <h2 className="AccountLogin-title">Reset password</h2>

                  <form className="AccountLogin-form" onSubmit={handleSubmit}>
                    <div className="AccountLogin-input-group">
                      <input
                        type="email"
                        name="email"
                        className="AccountLogin-input"
                        placeholder="Your email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="AccountLogin-options">
                      <label className="AccountLogin-checkbox-label">
                        <input
                          type="checkbox"
                          name="isRobotChecked"
                          checked={formData.isRobotChecked}
                          onChange={handleInputChange}
                        />
                        <span>I&apos;m not a robot.</span>
                      </label>
                    </div>

                    {statusMessage && (
                      <p className="AccountLogin-status">{statusMessage}</p>
                    )}

                    <button
                      type="submit"
                      className="AccountLogin-submit-btn"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Sending link...' : 'Reset a password'}
                    </button>
                  </form>

                  <p className="AccountLogin-footer-text">
                    Remember your password?{' '}
                    <button
                      type="button"
                      className="AccountLogin-link-btn AccountLogin-link-btn--red"
                      onClick={() => handleSwitchView('login')}
                    >
                      Log in
                    </button>
                  </p>
                </>
              )}

              {/* VIEW 3: SIGN UP */}
              {view === 'signup' && (
                <>
                  <h2 className="AccountLogin-title">Create account</h2>

                  <button
                    type="button"
                    className="AccountLogin-google-btn"
                    onClick={handleGoogleLogin}
                    disabled={isSubmitting}
                  >
                    <svg width="18" height="18" viewBox="0 0 48 48">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                    <span>Sign up with Google</span>
                  </button>

                  <div className="AccountLogin-divider">
                    <span>or</span>
                  </div>

                  <form className="AccountLogin-form" onSubmit={handleSubmit}>
                    <div className="AccountLogin-input-group">
                      <input
                        type="text"
                        name="name"
                        className="AccountLogin-input"
                        placeholder="Full name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="AccountLogin-input-group">
                      <input
                        type="email"
                        name="email"
                        className="AccountLogin-input"
                        placeholder="Your email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="AccountLogin-input-group">
                      <input
                        type="password"
                        name="password"
                        className="AccountLogin-input"
                        placeholder="Create password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    {statusMessage && (
                      <p className="AccountLogin-status">{statusMessage}</p>
                    )}

                    <button
                      type="submit"
                      className="AccountLogin-submit-btn"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Creating...' : 'Create account'}
                    </button>
                  </form>

                  <p className="AccountLogin-footer-text">
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="AccountLogin-link-btn AccountLogin-link-btn--red"
                      onClick={() => handleSwitchView('login')}
                    >
                      Log in
                    </button>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AccountLogin;