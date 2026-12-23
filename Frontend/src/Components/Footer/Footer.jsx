import React, { useState } from 'react';
import './Footer.css';

import logoImg from '../../assets/logo.png';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const FacebookIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const XSocialIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YoutubeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const ArrowUpIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const Footer = () => {
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatusMessage('Thank you for subscribing to RKN Odisha updates!');
    setEmail('');
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const newsSections = [
    { label: 'Latest News', href: '#latest' },
    { label: 'Odisha Desk', href: '#odisha' },
    { label: 'Politics', href: '#politics' },
    { label: 'Opinions', href: '#opinions' },
    { label: 'World', href: '#world' },
  ];

  const categoriesLinks = [
    { label: 'Tech & AI', href: '#tech' },
    { label: 'Business', href: '#business' },
    { label: 'Media & Cinema', href: '#media' },
    { label: 'Arts & Culture', href: '#arts' },
    { label: 'E-Books', href: '#ebooks' },
  ];

  const companyLinks = [
    { label: 'About RKN Odisha', href: '#about' },
    { label: 'Editorial Policy', href: '#editorial' },
    { label: 'Advertise With Us', href: '#advertise' },
    { label: 'Contact Desk', href: '#contact' },
    { label: 'Privacy & Terms', href: '#privacy' },
  ];

  return (
    <footer className="Footer">
      {/* Top Crimson Accent Line */}
      <div className="Footer-accent-bar" aria-hidden="true" />

      <div className="Footer-container">
        {/* ================= MAIN FOOTER GRID ================= */}
        <div className="Footer-grid">
          {/* Brand Summary & Contact */}
          <div className="Footer-brand">
            <a href="/" className="Footer-logo-link" aria-label="RKN Odisha Home">
              <img src={logoImg} alt="RKN Odisha" className="Footer-logo" />
            </a>

            <p className="Footer-description">
              Delivering timely news, ground reports, policy insights, and cultural
              stories across Odisha and beyond with clarity and credibility.
            </p>

            <div className="Footer-meta-list">
              <div className="Footer-meta-item">
                <MapPinIcon />
                <span>Bhubaneswar, Odisha, India</span>
              </div>
              <div className="Footer-meta-item">
                <MailIcon />
                <a href="mailto:Desk@rknodisha.com" className="Footer-meta-link">
                  Desk@rknodisha.com
                </a>
              </div>
              <div className="Footer-meta-item">
                <PhoneIcon />
                <a href="tel:+918260485027" className="Footer-meta-link">
                  +91 82604 85027
                </a>
              </div>
            </div>

            <div className="Footer-socials">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="Footer-social-btn">
                <FacebookIcon />
              </a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X" className="Footer-social-btn">
                <XSocialIcon />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="Footer-social-btn">
                <InstagramIcon />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="Footer-social-btn">
                <YoutubeIcon />
              </a>
            </div>
          </div>

          {/* Navigation Column 1: News Desk */}
          <div className="Footer-col">
            <h4 className="Footer-heading">News Desk</h4>
            <ul className="Footer-list">
              {newsSections.map((item) => (
                <li key={item.label} className="Footer-list-item">
                  <a href={item.href} className="Footer-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation Column 2: Explore */}
          <div className="Footer-col">
            <h4 className="Footer-heading">Explore</h4>
            <ul className="Footer-list">
              {categoriesLinks.map((item) => (
                <li key={item.label} className="Footer-list-item">
                  <a href={item.href} className="Footer-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation Column 3: Information */}
          <div className="Footer-col">
            <h4 className="Footer-heading">Information</h4>
            <ul className="Footer-list">
              {companyLinks.map((item) => (
                <li key={item.label} className="Footer-list-item">
                  <a href={item.href} className="Footer-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Card */}
          <div className="Footer-newsletter">
            <h4 className="Footer-heading">Daily Briefings</h4>
            <p className="Footer-newsletter-text">
              Get top Odisha headlines and morning stories straight to your inbox.
            </p>

            <form className="Footer-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email.."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="Footer-input"
                required
              />
              <button type="submit" className="Footer-submit-btn">
                Subscribe
              </button>
            </form>

            <p className="Footer-status">
              {statusMessage || 'Zero spam. Unsubscribe anytime.'}
            </p>
          </div>
        </div>

        {/* ================= BOTTOM COPYRIGHT BAR ================= */}
        <div className="Footer-bottom">
          <p className="Footer-copyright">
            © {new Date().getFullYear()} <span>RKN Odisha</span>. All rights reserved.
          </p>

          <p className="Footer-credit">
            Developed by{' '}
            <a
              href="https://prwebstock.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="Footer-credit-link"
            >
              PR WEBSTOCK
            </a>
          </p>

          <div className="Footer-bottom-right">
            <span className="Footer-tagline">Trusted Regional & Digital Journalism</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="Footer-top-btn"
              aria-label="Scroll back to top"
            >
              <ArrowUpIcon />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;