
import React, { useEffect, useState } from 'react';
import {
  fetchPublishedCommentsByNews,
  postNewsComment,
} from '../../utils/newsStore';

import './ArticleComments.css';

const getInitials = (name = '') => {
  const parts = String(name || 'R').trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
};

const formatCommentTimeAgo = (createdAt, nowMs = Date.now()) => {
  if (!createdAt) return 'Just now';
  const dt = new Date(createdAt);
  if (Number.isNaN(dt.getTime())) return 'Just now';
  const diffMin = Math.floor(Math.max(0, nowMs - dt.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} ${diffMin === 1 ? 'min' : 'mins'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ${diffHr === 1 ? 'hr' : 'hrs'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 365) return `${diffDay} ${diffDay === 1 ? 'day' : 'days'} ago`;
  const diffYr = Math.floor(diffDay / 365);
  return `${diffYr} ${diffYr === 1 ? 'year' : 'years'} ago`;
};

const ArticleComments = ({ article = null }) => {
  const mapDbComments = (list = []) =>
    (Array.isArray(list) ? list : []).map((c, idx) => ({
      id: c._id || c.id || idx,
      author: c.author || 'Reader',
      createdAt: c.createdAt || null,
      body: c.body || '',
    }));

  const [comments, setComments] = useState([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const articleId = article?._id || article?.id || '';

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    if (!articleId) {
      setComments([]);
      return undefined;
    }
    fetchPublishedCommentsByNews(articleId).then((list) => {
      if (active) setComments(mapDbComments(list));
    });
    return () => {
      active = false;
    };
  }, [articleId]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [formNotice, setFormNotice] = useState('');

  const totalCount = comments.length;

  // ADD NEW COMMENT
  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanBody = commentBody.trim();

    if (!cleanName || !cleanEmail || !cleanBody) {
      setFormNotice('Please complete all fields before sending your comment.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!emailValid) {
      setFormNotice('Please enter a valid email address.');
      return;
    }

    if (!articleId) {
      setFormNotice('Unable to identify this article.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await postNewsComment(articleId, {
        author: cleanName,
        email: cleanEmail,
        body: cleanBody,
      });
      setFullName('');
      setEmail('');
      setCommentBody('');
      setFormNotice(result?.message || 'Thank you for your comment!');
      setTimeout(() => setFormNotice(''), 4000);
    } catch (err) {
      setFormNotice(err?.message || 'Could not post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="article-comments"
      className="ArticleComments"
      aria-label="Article Comments and Comment Form"
    >
      <div className="ArticleComments-container">

        <div className="ArticleComments-layout">

          {/* =====================================
              LEFT SIDE - COMMENTS SECTION
          ====================================== */}

          <div className="ArticleComments-list-col">

            <div className="ArticleComments-header">

              <span className="ArticleComments-section-label">
                COMMUNITY DISCUSSION
              </span>

              <h2 className="ArticleComments-heading">
                Comments{' '}
                <span className="ArticleComments-count">
                  ({totalCount})
                </span>
              </h2>

              <p className="ArticleComments-subtitle">
                Join the conversation and share your perspective with readers.
              </p>

            </div>

            <div className="ArticleComments-thread">
              {comments.length === 0 ? (
                <div className="ArticleComments-empty">
                  <p className="ArticleComments-empty-title">No published comments yet</p>
                  <p className="ArticleComments-empty-sub">
                    Be the first reader to share your perspective on this story.
                  </p>
                </div>
              ) : (
                comments.map((item) => (
                  <article
                    key={item.id}
                    className="ArticleComments-item"
                  >

                    <div className="ArticleComments-item-inner">

                      <div className="ArticleComments-avatarBadge" aria-hidden="true">
                        {getInitials(item.author)}
                      </div>

                      <div className="ArticleComments-content">

                      <div className="ArticleComments-meta">

                        <h3 className="ArticleComments-author">
                          {item.author}
                        </h3>

                        <div className="ArticleComments-submeta">

                          <time className="ArticleComments-time">
                            {formatCommentTimeAgo(item.createdAt, nowMs)}
                          </time>

                        </div>

                      </div>

                      <p className="ArticleComments-text">
                        {item.body}
                      </p>

                    </div>

                  </div>

                </article>
                ))
              )}

            </div>

          </div>

          {/* =====================================
              RIGHT SIDE - STICKY COMMENT FORM
          ====================================== */}

          <aside
            className="ArticleComments-form-col"
            aria-label="Leave a Comment Form"
          >

            <div className="ArticleComments-form-card">

              <div className="ArticleComments-form-header">

                <span className="ArticleComments-form-eyebrow">
                  DISCUSSION
                </span>

                <h2 className="ArticleComments-form-title">
                  Leave a Comment
                </h2>

                <p className="ArticleComments-form-desc">
                  Your email address will not be published.
                  Required fields are marked below.
                </p>

              </div>

              <form
                onSubmit={handleCommentSubmit}
                className="ArticleComments-form"
                noValidate
              >

                <div className="ArticleComments-field-group">

                  <label
                    htmlFor="ArticleComments-full-name"
                    className="ArticleComments-label"
                  >
                    Name
                  </label>

                  <input
                    id="ArticleComments-full-name"
                    type="text"
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="ArticleComments-input"
                    required
                  />

                </div>

                <div className="ArticleComments-field-group">

                  <label
                    htmlFor="ArticleComments-email"
                    className="ArticleComments-label"
                  >
                    Email Address
                  </label>

                  <input
                    id="ArticleComments-email"
                    type="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="ArticleComments-input"
                    required
                  />

                </div>

                <div className="ArticleComments-field-group">

                  <label
                    htmlFor="ArticleComments-message"
                    className="ArticleComments-label"
                  >
                    Your Comment
                  </label>

                  <textarea
                    id="ArticleComments-message"
                    rows="6"
                    placeholder="Write your thoughts here..."
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    className="ArticleComments-textarea"
                    required
                  />

                </div>

                {formNotice && (
                  <p
                    className="ArticleComments-notice"
                    role="status"
                  >
                    {formNotice}
                  </p>
                )}

                <button
                  type="submit"
                  className="ArticleComments-submit-btn"
                >
                  Send Comment
                </button>

                <p className="ArticleComments-privacy-note">
                  <span aria-hidden="true">🔒</span>
                  Your information stays private.
                </p>

              </form>

            </div>

          </aside>

        </div>

      </div>
    </section>
  );
};

export default ArticleComments;
