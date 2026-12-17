import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatDisplayDate,
  getArticleLink,
  resolveNewsImage,
} from '../../utils/newsStore';
import newsImg from '../../assets/newsletter.webp';
import post1 from '../../assets/post-2.webp';
import post2 from '../../assets/post-1.webp';
import post3 from '../../assets/post-3.webp';
import './ArticleThree.css';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const MediumIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
  </svg>
);

const XSocialIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const ArrowUpIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

const MoonIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const ArticleThree = ({ article = null, allNews = [] }) => {
  const [commentOpen, setCommentOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [softAccent, setSoftAccent] = useState(false);

  const displayAuthor = article?.author || 'Amir Nisi';
  const displayAuthorAvatar = resolveNewsImage(article?.authorImage, newsImg);
  const displayAuthorBio = article
    ? `${article.authorDesignation ? `${article.authorDesignation} — ` : ''}Editorial contributor covering ${article.category || 'News'} stories for RKN Odisha.`
    : 'Creative and experienced content writer with 6+ years of experience crafting unique content strategies for RKN Odisha to turn everyday readers into engaged community members.';

  const currentIdx = allNews.findIndex(
    (n) => (n._id || n.id) === (article?._id || article?.id)
  );
  const prevDbArticle = currentIdx > 0 ? allNews[currentIdx - 1] : null;
  const nextDbArticle =
    currentIdx >= 0 && currentIdx < allNews.length - 1 ? allNews[currentIdx + 1] : null;

  const dbRelatedTopics = allNews
    .filter((n) => (n._id || n.id) !== (article?._id || article?.id))
    .slice(0, 4)
    .map((n, idx) => ({
      id: n._id || n.id,
      title: n.title,
      date: formatDisplayDate(n) || 'Recent',
      image: resolveNewsImage(n.image, [post1, newsImg, post2, post3][idx % 4]),
      to: getArticleLink(n),
    }));

  const relatedTopics = article
    ? dbRelatedTopics
    : [
        {
          id: 1,
          title: 'The Art of Baking: From Classic Bread to Artisan Pastries',
          date: 'Feb 28, 2024',
          image: post1,
        },
        {
          id: 2,
          title: 'AI and Marketing: Unlocking Customer Insights',
          date: 'Feb 22, 2024',
          image: newsImg,
        },
        {
          id: 3,
          title: 'Hidden Gems: Underrated Travel Destinations Around the World',
          date: 'Feb 14, 2024',
          image: post2,
        },
        {
          id: 4,
          title: 'Eco-Tourism: Traveling Responsibly and Sustainably',
          date: 'Feb 8, 2024',
          image: post3,
        },
      ];

  const handleScrollTop = (e) => {
    if (e) e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!authorName.trim() || !commentText.trim()) return;
    setComments((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: authorName.trim(),
        text: commentText.trim(),
        date: 'Just now',
      },
    ]);
    setAuthorName('');
    setCommentText('');
    setCommentOpen(false);
  };

  return (
    <div
      className={`ArticleThree ${softAccent ? 'is-tinted' : ''}`}
      aria-label="Author, Article Navigation, Related Stories and Comments"
    >
      {/* ================= FULL-WIDTH PREV/NEXT SECTION ================= */}
      {(!article || prevDbArticle || nextDbArticle) && (
        <section className="ArticleThree-section ArticleThree-author-section">
          <div className="ArticleThree-container">
            {!article && (
              <>
                {/* Author Box (fallback only when no DB article) */}
                <div className="ArticleThree-author-card">
                  <img
                    src={displayAuthorAvatar}
                    alt={displayAuthor}
                    className="ArticleThree-author-avatar"
                  />
                  <div className="ArticleThree-author-content">
                    <h2 className="ArticleThree-author-name">{displayAuthor}</h2>
                    <p className="ArticleThree-author-bio">
                      {displayAuthorBio}
                    </p>
                    <div className="ArticleThree-author-socials" aria-label="Author social links">
                      <a
                        href="#medium"
                        onClick={handleScrollTop}
                        className="ArticleThree-social-link"
                        aria-label="Medium"
                      >
                        <MediumIcon />
                      </a>
                      <a
                        href="#x"
                        onClick={handleScrollTop}
                        className="ArticleThree-social-link"
                        aria-label="X"
                      >
                        <XSocialIcon />
                      </a>
                      <a
                        href="#linkedin"
                        onClick={handleScrollTop}
                        className="ArticleThree-social-link"
                        aria-label="LinkedIn"
                      >
                        <LinkedInIcon />
                      </a>
                    </div>
                  </div>
                </div>
                <hr className="ArticleThree-divider" />
              </>
            )}

            {/* Prev / Next Article Row */}
            <nav className="ArticleThree-prevnext" aria-label="Article navigation">
              {prevDbArticle ? (
                <Link
                  to={getArticleLink(prevDbArticle)}
                  className="ArticleThree-nav-item ArticleThree-nav-prev"
                >
                  <img
                    src={resolveNewsImage(prevDbArticle.image, post1)}
                    alt={prevDbArticle.title}
                    className="ArticleThree-nav-thumb"
                  />
                  <div className="ArticleThree-nav-text">
                    <span className="ArticleThree-nav-label">Prev Article</span>
                    <h3 className="ArticleThree-nav-title">{prevDbArticle.title}</h3>
                  </div>
                </Link>
              ) : !article ? (
                <a
                  href="#prev-article"
                  onClick={handleScrollTop}
                  className="ArticleThree-nav-item ArticleThree-nav-prev"
                >
                  <img
                    src={post1}
                    alt="Previous Article"
                    className="ArticleThree-nav-thumb"
                  />
                  <div className="ArticleThree-nav-text">
                    <span className="ArticleThree-nav-label">Prev Article</span>
                    <h3 className="ArticleThree-nav-title">
                      Tech Innovations Reshaping the Retail Landscape: AI Payments
                    </h3>
                  </div>
                </a>
              ) : <div />}

              {nextDbArticle ? (
                <Link
                  to={getArticleLink(nextDbArticle)}
                  className="ArticleThree-nav-item ArticleThree-nav-next"
                >
                  <div className="ArticleThree-nav-text">
                    <span className="ArticleThree-nav-label">Next Article</span>
                    <h3 className="ArticleThree-nav-title">{nextDbArticle.title}</h3>
                  </div>
                  <img
                    src={resolveNewsImage(nextDbArticle.image, newsImg)}
                    alt={nextDbArticle.title}
                    className="ArticleThree-nav-thumb"
                  />
                </Link>
              ) : !article ? (
                <a
                  href="#next-article"
                  onClick={handleScrollTop}
                  className="ArticleThree-nav-item ArticleThree-nav-next"
                >
                  <div className="ArticleThree-nav-text">
                    <span className="ArticleThree-nav-label">Next Article</span>
                    <h3 className="ArticleThree-nav-title">
                      The Rise of AI-Powered Personal Assistants: How They Manage
                    </h3>
                  </div>
                  <img
                    src={newsImg}
                    alt="Next Article"
                    className="ArticleThree-nav-thumb"
                  />
                </a>
              ) : <div />}
            </nav>
          </div>
        </section>
      )}

      {/* ================= FULL-WIDTH RELATED TOPICS SECTION ================= */}
      {relatedTopics.length > 0 && (
        <section className="ArticleThree-section ArticleThree-related-section">
          <div className="ArticleThree-container">
            <h2 className="ArticleThree-related-heading">Related to this topic:</h2>

            <div className="ArticleThree-related-grid">
              {relatedTopics.map((item) => (
                <article key={item.id} className="ArticleThree-card">
                  {item.to ? (
                    <Link to={item.to} className="ArticleThree-card-link">
                      <div className="ArticleThree-card-img-wrap">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="ArticleThree-card-img"
                        />
                      </div>
                      <h3 className="ArticleThree-card-title">{item.title}</h3>
                      <time className="ArticleThree-card-date">{item.date}</time>
                    </Link>
                  ) : (
                    <a
                      href="#related-story"
                      onClick={handleScrollTop}
                      className="ArticleThree-card-link"
                    >
                      <div className="ArticleThree-card-img-wrap">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="ArticleThree-card-img"
                        />
                      </div>
                      <h3 className="ArticleThree-card-title">{item.title}</h3>
                      <time className="ArticleThree-card-date">{item.date}</time>
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      
    </div>
  );
};

export default ArticleThree;