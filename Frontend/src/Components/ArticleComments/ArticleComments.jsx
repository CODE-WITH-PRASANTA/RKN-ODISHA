
import React, { useState } from 'react';

import newsImg from '../../assets/newsletter.webp';
import post1 from '../../assets/post-1.webp';
import post2 from '../../assets/post-2.webp';
import post3 from '../../assets/post-3.webp';

import './ArticleComments.css';

const INITIAL_COMMENTS = [
  {
    id: 1,
    author: 'Merrill Rayos',
    timeAgo: '2 days ago',
    avatar: post1,
    body: 'Great breakdown of how neighborhood food culture and local creators shape everyday city life. The balance between regional roots and modern presentation feels spot on.',
    replies: [],
  },
  {
    id: 2,
    author: 'Jackqueline Sprang',
    timeAgo: '2 days ago',
    avatar: post2,
    body: 'Consistency on busy evenings really is what turns first-time visitors into regulars. Love seeing local spots get thoughtful editorial coverage.',
    replies: [
      {
        id: 201,
        author: 'RKN Editorial Desk',
        timeAgo: '1 day ago',
        avatar: newsImg,
        body: 'Thank you for reading! We plan to spotlight even more independent kitchens across the region soon.',
      },
    ],
  },
  {
    id: 3,
    author: 'Sanford Crowley',
    timeAgo: '2 days ago',
    avatar: post3,
    body: 'Walkable lanes and welcoming weekend gathering spaces make such a big difference for families and friends looking to unwind together.',
    replies: [],
  },
  {
    id: 4,
    author: 'Lyndon Pocckay',
    timeAgo: '2 days ago',
    avatar: newsImg,
    body: 'Honest flavors and clean presentation always win over loud promotions. Looking forward to the next story in this series.',
    replies: [],
  },
  {
    id: 5,
    author: 'Aleen Crigger',
    timeAgo: '2 days ago',
    avatar: post1,
    body: 'Well-paced read with practical takeaways for anyone building a local brand or planning a weekend food walk.',
    replies: [],
  },
];

const ArticleComments = () => {
  const [comments, setComments] = useState(INITIAL_COMMENTS);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [formNotice, setFormNotice] = useState('');

  const [replyingToId, setReplyingToId] = useState(null);
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyText, setReplyText] = useState('');

  const totalCount = comments.reduce(
    (sum, item) => sum + 1 + (item.replies?.length || 0),
    0
  );

  // ADD NEW COMMENT
  const handleCommentSubmit = (e) => {
    e.preventDefault();

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanEmail = email.trim();
    const cleanBody = commentBody.trim();

    if (!cleanFirst || !cleanLast || !cleanEmail || !cleanBody) {
      setFormNotice('Please complete all fields before sending your comment.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!emailValid) {
      setFormNotice('Please enter a valid email address.');
      return;
    }

    const newEntry = {
      id: Date.now(),
      author: `${cleanFirst} ${cleanLast}`,
      timeAgo: 'Just now',
      avatar: newsImg,
      body: cleanBody,
      replies: [],
    };

    setComments((prev) => [newEntry, ...prev]);

    setFirstName('');
    setLastName('');
    setEmail('');
    setCommentBody('');

    setFormNotice('Your comment has been published.');

    setTimeout(() => setFormNotice(''), 3500);
  };

  // OPEN / CLOSE REPLY
  const handleToggleReply = (commentId) => {
    setReplyingToId((prev) =>
      prev === commentId ? null : commentId
    );

    setReplyAuthor('');
    setReplyText('');
  };

  // ADD REPLY
  const handleReplySubmit = (e, commentId) => {
    e.preventDefault();

    const cleanName = replyAuthor.trim() || 'Guest Reader';
    const cleanReply = replyText.trim();

    if (!cleanReply) return;

    setComments((prev) =>
      prev.map((item) => {
        if (item.id !== commentId) return item;

        return {
          ...item,
          replies: [
            ...item.replies,
            {
              id: Date.now(),
              author: cleanName,
              timeAgo: 'Just now',
              avatar: newsImg,
              body: cleanReply,
            },
          ],
        };
      })
    );

    setReplyingToId(null);
    setReplyAuthor('');
    setReplyText('');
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

              {comments.map((item) => (
                <article
                  key={item.id}
                  className="ArticleComments-item"
                >

                  <div className="ArticleComments-item-inner">

                    <img
                      src={item.avatar}
                      alt={item.author}
                      className="ArticleComments-avatar"
                    />

                    <div className="ArticleComments-content">

                      <div className="ArticleComments-meta">

                        <h3 className="ArticleComments-author">
                          {item.author}
                        </h3>

                        <div className="ArticleComments-submeta">

                          <time className="ArticleComments-time">
                            {item.timeAgo}
                          </time>

                          <span
                            className="ArticleComments-dot"
                            aria-hidden="true"
                          >
                            |
                          </span>

                          <button
                            type="button"
                            onClick={() => handleToggleReply(item.id)}
                            className="ArticleComments-reply-btn"
                          >
                            {replyingToId === item.id ? 'Close' : 'Reply'}
                          </button>

                        </div>

                      </div>

                      <p className="ArticleComments-text">
                        {item.body}
                      </p>

                      {/* INLINE REPLY FORM */}

                      {replyingToId === item.id && (
                        <form
                          onSubmit={(e) =>
                            handleReplySubmit(e, item.id)
                          }
                          className="ArticleComments-reply-form"
                        >

                          <input
                            type="text"
                            placeholder="Your name"
                            value={replyAuthor}
                            onChange={(e) =>
                              setReplyAuthor(e.target.value)
                            }
                            className="ArticleComments-input"
                            required
                          />

                          <textarea
                            rows="3"
                            placeholder={`Write a reply to ${item.author}...`}
                            value={replyText}
                            onChange={(e) =>
                              setReplyText(e.target.value)
                            }
                            className="ArticleComments-textarea"
                            required
                          />

                          <div className="ArticleComments-reply-actions">

                            <button
                              type="submit"
                              className="ArticleComments-reply-submit"
                            >
                              Post Reply
                            </button>

                            <button
                              type="button"
                              onClick={() => setReplyingToId(null)}
                              className="ArticleComments-reply-cancel"
                            >
                              Cancel
                            </button>

                          </div>

                        </form>
                      )}

                      {/* EXISTING REPLIES */}

                      {item.replies?.length > 0 && (
                        <div className="ArticleComments-replies">

                          {item.replies.map((reply) => (
                            <div
                              key={reply.id}
                              className="ArticleComments-reply-item"
                            >

                              <img
                                src={reply.avatar}
                                alt={reply.author}
                                className="ArticleComments-reply-avatar"
                              />

                              <div className="ArticleComments-reply-body-wrap">

                                <div className="ArticleComments-meta">

                                  <h4 className="ArticleComments-author ArticleComments-reply-author">
                                    {reply.author}
                                  </h4>

                                  <time className="ArticleComments-time">
                                    {reply.timeAgo}
                                  </time>

                                </div>

                                <p className="ArticleComments-text">
                                  {reply.body}
                                </p>

                              </div>

                            </div>
                          ))}

                        </div>
                      )}

                    </div>

                  </div>

                </article>
              ))}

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
                    htmlFor="ArticleComments-first-name"
                    className="ArticleComments-label"
                  >
                    First Name
                  </label>

                  <input
                    id="ArticleComments-first-name"
                    type="text"
                    placeholder="Enter your first name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="ArticleComments-input"
                    required
                  />

                </div>

                <div className="ArticleComments-field-group">

                  <label
                    htmlFor="ArticleComments-last-name"
                    className="ArticleComments-label"
                  >
                    Last Name
                  </label>

                  <input
                    id="ArticleComments-last-name"
                    type="text"
                    placeholder="Enter your last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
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
