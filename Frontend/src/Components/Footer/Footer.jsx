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

const WhatsAppIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm0 18.15c-1.49 0-2.94-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c.01 4.54-3.69 8.23-8.22 8.23zm4.51-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.17 1.73 2.65 4.2 3.71.59.25 1.05.4 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.12-.22-.19-.47-.31z" />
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
              <a
                href="https://www.facebook.com/profile.php?id=61550867652492&rdid=gvVuSKX6Z6IAzWs3&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1EUPUT3th9%2F#"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="Footer-social-btn Footer-social-btn--facebook"
              >
                <FacebookIcon />
              </a>
              <a
                href="https://www.instagram.com/rkn_odisha?cnvx=MnF2Y29zNmZ0cjlk"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="Footer-social-btn Footer-social-btn--instagram"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://wa.me/918260485027"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="Footer-social-btn Footer-social-btn--whatsapp"
              >
                <WhatsAppIcon />
              </a>
              <a
                href="https://x.com/RknOdishaephee"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="Footer-social-btn Footer-social-btn--x"
              >
                <XSocialIcon />
              </a>
              <a
                href="https://www.youtube.com/@rknodisha"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="Footer-social-btn Footer-social-btn--youtube"
              >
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
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;