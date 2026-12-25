import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  filterNewsByCategory,
  formatDisplayDate,
  getArticleLink,
  getCategoryLink,
  resolveNewsImage,
  stripHtml,
} from '../../utils/newsStore';
import featureImg from '../../assets/newsletter.webp';
import post1 from '../../assets/post-1.webp';
import post2 from '../../assets/post-2.webp';
import post3 from '../../assets/post-3.webp';
import './ArticleTwo.css';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const FacebookIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const XSocialIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm0 18.15c-1.49 0-2.94-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c.01 4.54-3.69 8.23-8.22 8.23zm4.51-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.17 1.73 2.65 4.2 3.71.59.25 1.05.4 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.12-.22-.19-.47-.31z" />
  </svg>
);

const MailIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LinkIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const ArrowUpRightIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const EyeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const ArticleTwo = ({ article = null, allNews = [] }) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [igCopied, setIgCopied] = useState(false);

  const displayCategory = article?.category || 'News';
  const displayTitle = article?.title || '';
  const displayImage = resolveNewsImage(article?.image, '');
  const displayDate = article
    ? formatDisplayDate(article) || 'Recent'
    : 'December 10, 2026';
  const plainText = stripHtml(article?.content || '');
  const wordCount = [article?.title, article?.metaDescription, plainText]
    .filter(Boolean)
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readMins = wordCount > 0 ? Math.max(1, Math.round(wordCount / 200)) : 1;
  const viewCount = Number(article?.views || 0);
  const displayLead = article
    ? article.metaDescription || ''
    : 'How independent culinary creators are transforming everyday neighborhood stalls into vibrant destinations for regional craft, authentic flavors, and modern presentation.';
  const authorName = article?.author || 'RKN Odisha Desk';
  const authorRole = article?.authorDesignation || 'Editorial & News Team';
  const authorAvatar = resolveNewsImage(article?.authorImage, '');
  const authorInitials =
    authorName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'RK';

  const tagsList = article
    ? (Array.isArray(article.tags) ? article.tags : []).map((t) => ({
        label: t,
        to: getCategoryLink(article.category),
      }))
    : [
        { label: 'Food', href: '#tag-food' },
        { label: 'Life Style', href: '#tag-lifestyle' },
        { label: 'Tech', href: '#tag-tech' },
        { label: 'Travel', href: '#tag-travel' },
      ];

  const dbRelated = allNews
    .filter((item) => (item._id || item.id) !== (article?._id || article?.id))
    .slice(0, 3)
    .map((item, idx) => ({
      id: item._id || item.id,
      category: item.category || 'News',
      title: item.title,
      readTime: formatDisplayDate(item) || 'Recent',
      image: resolveNewsImage(item.image, [post1, post2, post3][idx % 3]),
      to: getArticleLink(item),
    }));

  const relatedStories = article
    ? dbRelated
    : [
        {
          id: 1,
          category: 'Culinary',
          title: 'Coastal Spice Routes & Modern Odisha Kitchens',
          readTime: '4 Min Read',
          image: post1,
        },
        {
          id: 2,
          category: 'Culture',
          title: 'How Weekend Night Markets Are Reshaping City Hangouts',
          readTime: '6 Min Read',
          image: post2,
        },
        {
          id: 3,
          category: 'Lifestyle',
          title: 'Artisanal Coffee & Slow Mornings Across Bhubaneswar',
          readTime: '5 Min Read',
          image: post3,
        },
      ];

  const handleTagClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getShareUrl = () => {
    if (typeof window === 'undefined') return '';
    if (article) {
      const path = getArticleLink(article);
      if (path && path.startsWith('/')) {
        return `${window.location.origin}${path}`;
      }
    }
    return window.location.href;
  };

  const getFacebookShareUrl = (canonicalUrl) => {
    const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
    const id = article?._id || article?.id;
    const isPublicApi =
      /^https?:\/\//i.test(apiBase) && !/localhost|127\.0\.0\.1/i.test(apiBase);
    if (id && isPublicApi && typeof window !== 'undefined') {
      const origin = encodeURIComponent(window.location.origin);
      return `${apiBase}/og/article?id=${encodeURIComponent(id)}&origin=${origin}&redirect=1`;
    }
    return canonicalUrl;
  };

  const articleShareUrl = getShareUrl();
  const socialShareUrl = articleShareUrl;
  const encodedUrl = encodeURIComponent(socialShareUrl);
  const encodedFbUrl = encodeURIComponent(getFacebookShareUrl(articleShareUrl));
  const encodedTitle = encodeURIComponent(displayTitle || 'RKN Odisha');
  const encodedWhatsAppText = encodeURIComponent(`*${displayTitle}*\n\n${socialShareUrl}`);

  const handleCopyLink = (e) => {
    e.preventDefault();
    if (navigator.clipboard && articleShareUrl) {
      navigator.clipboard.writeText(articleShareUrl).catch(() => {});
    }
    setIgCopied(false);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleInstagramShare = () => {
    if (navigator.clipboard && articleShareUrl) {
      navigator.clipboard.writeText(articleShareUrl).catch(() => {});
    }
    setCopiedLink(false);
    setIgCopied(true);
    setTimeout(() => setIgCopied(false), 2600);
  };

  const renderShareButtons = () => (
    <div className="ArticleTwo-share-row" aria-label="Share this article">
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedFbUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="ArticleTwo-share-btn ArticleTwo-share-btn--facebook"
        aria-label="Share on Facebook"
        title="Share on Facebook"
      >
        <FacebookIcon />
      </a>
      <a
        href="https://www.instagram.com/"
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleInstagramShare}
        className="ArticleTwo-share-btn ArticleTwo-share-btn--instagram"
        aria-label="Share on Instagram (copies link)"
        title="Copies article link & opens Instagram"
      >
        <InstagramIcon />
      </a>
      <a
        href={`https://wa.me/?text=${encodedWhatsAppText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="ArticleTwo-share-btn ArticleTwo-share-btn--whatsapp"
        aria-label="Share on WhatsApp"
        title="Share on WhatsApp"
      >
        <WhatsAppIcon />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="ArticleTwo-share-btn ArticleTwo-share-btn--x"
        aria-label="Share on X"
        title="Share on X"
      >
        <XSocialIcon />
      </a>
      <a
        href={`mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${displayTitle}\n\n${articleShareUrl}`)}`}
        className="ArticleTwo-share-btn ArticleTwo-share-btn--mail"
        aria-label="Share via Email"
        title="Share via Email"
      >
        <MailIcon />
      </a>
      <button
        type="button"
        onClick={handleCopyLink}
        className={`ArticleTwo-share-btn ArticleTwo-share-btn--copy ${copiedLink ? 'is-copied' : ''}`}
        aria-label="Copy article link"
        title={copiedLink ? 'Link copied!' : 'Copy link'}
      >
        <LinkIcon />
      </button>
      {(copiedLink || igCopied) && (
        <span className="ArticleTwo-copied-pill">
          {igCopied ? 'Link copied for Instagram!' : 'Copied!'}
        </span>
      )}
    </div>
  );

  if (!article) return null;

  return (
    <section className="ArticleTwo" aria-label="Article Body and Sidebar">
      {/* ================= TWO-COLUMN FULL-WIDTH CONTENT LAYOUT ================= */}
      <div className="ArticleTwo-container">
        <div className="ArticleTwo-content-layout">
          {/* MAIN LEFT EDITORIAL COLUMN */}
          <div className="ArticleTwo-main-column">
            {displayImage && (
              <figure className="ArticleTwo-heroFigure">
                <img
                  src={displayImage}
                  alt={displayTitle}
                  className="ArticleTwo-heroImg"
                />
                {article.featured && (
                  <span className="ArticleTwo-heroBadge">Featured Story</span>
                )}
              </figure>
            )}

            <div className="ArticleTwo-headerMeta">
              <Link to={getCategoryLink(displayCategory)} className="ArticleTwo-catPill">
                {displayCategory}
              </Link>
              <span className="ArticleTwo-metaChip">
                <CalendarIcon /> {displayDate}
              </span>
              <span className="ArticleTwo-metaChip">
                <ClockIcon /> {readMins} Min Read
              </span>
              {article && (
                <span className="ArticleTwo-metaChip">
                  <EyeIcon /> {viewCount} {viewCount === 1 ? 'View' : 'Views'}
                </span>
              )}
            </div>

            <h1 className="ArticleTwo-mainTitle">{displayTitle}</h1>

            {displayLead && <p className="ArticleTwo-mainLead">{displayLead}</p>}

            <div className="ArticleTwo-authorBar">
              <div className="ArticleTwo-authorAvatar" aria-hidden="true">
                {authorAvatar ? (
                  <img src={authorAvatar} alt={authorName} />
                ) : (
                  authorInitials
                )}
              </div>
              <div>
                <p className="ArticleTwo-authorName">{authorName}</p>
                <p className="ArticleTwo-authorRole">{authorRole}</p>
              </div>
            </div>

            {article ? (
              <div className="ArticleTwo-body">
                <div
                  className="ArticleTwo-paragraph"
                  dangerouslySetInnerHTML={{ __html: article.content || '' }}
                />

                {Array.isArray(article.gallery) && article.gallery.length > 0 && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '14px',
                      marginTop: '20px',
                    }}
                  >
                    {article.gallery.map((imgUrl, idx) => (
                      <img
                        key={idx}
                        src={resolveNewsImage(imgUrl)}
                        alt={`${article.title} ${idx + 1}`}
                        style={{
                          width: '100%',
                          height: '200px',
                          objectFit: 'cover',
                          borderRadius: '12px',
                        }}
                      />
                    ))}
                  </div>
                )}

                {Array.isArray(article.videos) && article.videos.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '24px' }}>
                    {article.videos.map((vid, idx) =>
                      vid.id ? (
                        <div key={idx}>
                          {vid.title && <h3 className="ArticleTwo-subheading">{vid.title}</h3>}
                          <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: '12px', overflow: 'hidden' }}>
                            <iframe
                              src={`https://www.youtube.com/embed/${vid.id}`}
                              title={vid.title || `Video ${idx + 1}`}
                              allowFullScreen
                              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                            />
                          </div>
                        </div>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="ArticleTwo-body">
              <p className="ArticleTwo-paragraph ArticleTwo-dropcap">
                Street-side food culture has grown far beyond quick snacks into a
                vibrant space for culinary craft, regional pride, and community
                connection. Across bustling neighborhoods and weekend markets,
                independent vendors are pairing fresh local ingredients with
                modern presentation to create memorable everyday dining
                experiences.
              </p>

              <p className="ArticleTwo-paragraph">
                Conversations with local creators, home-grown chefs, and city
                explorers show that great food spots thrive when authenticity
                meets consistency. Whether a stall is known for crisp morning
                plates, spice-rich evening bites, or small-batch desserts,
                regulars return for honest flavors and welcoming hospitality.
              </p>

              {/* Editorial Pull Quote */}
              <blockquote className="ArticleTwo-pullquote">
                “When people care deeply about what they serve, every plate tells
                a clear story without needing loud promotional claims.”
              </blockquote>

              {/* Float Side Image + Paragraph Block */}
              <div className="ArticleTwo-float-block">
                <figure className="ArticleTwo-side-figure">
                  <img
                    src={post1}
                    alt="Fresh local ingredients and culinary preparation"
                    className="ArticleTwo-side-img"
                  />
                  <figcaption className="ArticleTwo-caption">
                    Fresh ingredients &amp; craft, by RKN Odisha
                  </figcaption>
                </figure>

                <p className="ArticleTwo-paragraph">
                  Walkable streets, neighborhood squares, and seasonal food
                  gatherings make discovering new flavors effortless. Diverse
                  communities bring distinct traditions to the table—blending
                  heritage recipes with contemporary twists that appeal to both
                  curious newcomers and longtime locals.
                </p>

                <p className="ArticleTwo-paragraph">
                  Even in fast-moving city hubs, food stories resonate strongest
                  when rooted in real places and everyday routines. A well-timed
                  recipe, a signature sauce, or a lively evening crowd often
                  captures the spirit of a neighborhood better than any formal
                  guide.
                </p>

                <p className="ArticleTwo-paragraph">
                  Strong visual presentation paired with genuine taste helps
                  emerging food makers stand out organically across local
                  communities.
                </p>
              </div>

              {/* Subheading 1 */}
              <h2 id="regional-flavors" className="ArticleTwo-subheading">
                Regional Flavors &amp; Craft
              </h2>

              <p className="ArticleTwo-paragraph">
                Modern food culture rewards creators who respect their roots
                while adapting thoughtfully to changing tastes. From cleaner oil
                choices and better packaging to seasonal menus, small upgrades
                elevate street favorites into dependable go-to spots.
              </p>

              <p className="ArticleTwo-paragraph">
                Exploring nearby towns and local markets also highlights how
                geography shapes menu staples. Coastal spices, farm-fresh
                produce, and traditional cooking methods give each destination
                its own unmistakable identity.
              </p>

              {/* Full-Width Mid-Article Image */}
              <figure className="ArticleTwo-mid-figure">
                <img
                  src={post2}
                  alt="Artisanal preparation and shared neighborhood table"
                  className="ArticleTwo-mid-img"
                />
                <figcaption className="ArticleTwo-caption ArticleTwo-caption-center">
                  Neighborhood Craft, by RKN Odisha
                </figcaption>
              </figure>

              <p className="ArticleTwo-paragraph">
                As digital discovery makes it easier to find hidden gems, word of
                mouth still anchors trust. Consistent quality on busy evenings is
                what turns a first-time visitor into a loyal supporter who
                recommends the spot to friends and family.
              </p>

              <p className="ArticleTwo-paragraph">
                Thoughtful planning—such as clear prep schedules, balanced menu
                sizes, and attentive service—allows small kitchens to maintain
                high standards even during peak hours.
              </p>

              {/* Subheading 2 */}
              <h2 id="community-spaces" className="ArticleTwo-subheading">
                Community Spaces &amp; Weekend Culture
              </h2>

              <p className="ArticleTwo-paragraph">
                Food and gathering places shape how people spend their downtime
                and connect with one another. Lively evening markets, open-air
                stalls, and family-friendly hangouts turn ordinary outings into
                shared memories.
              </p>

              <p className="ArticleTwo-paragraph">
                When cities invest in clean public spaces, accessible walkways,
                and supportive local vendors, food culture flourishes
                naturally—bringing energy, color, and warmth to everyday life.
              </p>

              {/* Secondary Left-Floated Image + Wrap Text */}
              <div className="ArticleTwo-wrap-block">
                <figure className="ArticleTwo-wrap-figure">
                  <img
                    src={post3}
                    alt="Shared meals and lively gathering"
                    className="ArticleTwo-wrap-img"
                  />
                  <figcaption className="ArticleTwo-caption">
                    Shared Moments &amp; Table Culture
                  </figcaption>
                </figure>

                <p className="ArticleTwo-paragraph">
                  Walkable lanes and welcoming gathering spots make exploring new
                  dishes simple and spontaneous. Varied culinary styles across a
                  city create a rich tapestry of flavors that keeps every outing
                  fresh.
                </p>

                <p className="ArticleTwo-paragraph">
                  Ultimately, the best gourmet street food feels approachable,
                  honest, and alive—celebrating good company, seasonal
                  ingredients, and the joy of discovering something delicious
                  right around the corner.
                </p>
              </div>

              <p className="ArticleTwo-paragraph">
                Whether you are planning a weekend food walk or building a local
                food brand, focusing on craft, consistency, and community will
                always keep your story engaging. Stay tuned with RKN Odisha for
                more stories on food trends, local creators, lifestyle guides, and
                emerging ideas.
              </p>
              </div>
            )}

            {/* ================= BOTTOM TAGS & SHARE BAR ================= */}
            <footer className="ArticleTwo-footer">
              {tagsList.length > 0 && (
                <div className="ArticleTwo-tags">
                  <span className="ArticleTwo-tags-label">Tags:</span>
                  {tagsList.map((tag) =>
                    tag.to ? (
                      <Link
                        key={tag.label}
                        to={tag.to}
                        className="ArticleTwo-tag-chip"
                      >
                        #{tag.label}
                      </Link>
                    ) : (
                      <a
                        key={tag.label}
                        href={tag.href}
                        onClick={handleTagClick}
                        className="ArticleTwo-tag-chip"
                      >
                        #{tag.label}
                      </a>
                    )
                  )}
                </div>
              )}

              <div className="ArticleTwo-bottom-share">
                <span className="ArticleTwo-bottom-share-label">
                  Share Story:
                </span>
                {renderShareButtons()}
              </div>
            </footer>
          </div>

          {/* RIGHT STICKY SIDEBAR COLUMN */}
          <aside className="ArticleTwo-sidebar" aria-label="Article Sidebar">
            <div className="ArticleTwo-sidebar-sticky">
              {/* In This Article Quick Jump Card */}
              {!article && (
                <div className="ArticleTwo-sidebar-card">
                  <h3 className="ArticleTwo-sidebar-title">In This Story</h3>
                  <ul className="ArticleTwo-toc-list">
                    <li>
                      <a href="#regional-flavors" className="ArticleTwo-toc-link">
                        <span>01. Regional Flavors &amp; Craft</span>
                        <ArrowUpRightIcon />
                      </a>
                    </li>
                    <li>
                      <a href="#community-spaces" className="ArticleTwo-toc-link">
                        <span>02. Community Spaces &amp; Weekend Culture</span>
                        <ArrowUpRightIcon />
                      </a>
                    </li>
                  </ul>
                </div>
              )}

              {/* Card 1: More From RKN Odisha (Categories) */}
              <div className="ArticleTwo-sidebar-card ArticleTwo-sidebar-card--premium">
                <div className="ArticleTwo-sidebar-head">
                  <div>
                    <h3 className="ArticleTwo-sidebar-title">More From RKN Odisha</h3>
                    <p className="ArticleTwo-sidebar-sub">Explore news categories</p>
                  </div>
                </div>
                <ul className="ArticleTwo-catGrid">
                  {['Latest', 'Opinions', 'Politics', 'World', 'Media', 'Tech', 'Business'].map((cat, idx) => {
                    const isActive =
                      String(displayCategory || '').toLowerCase() === cat.toLowerCase();
                    return (
                      <li key={cat}>
                        <Link
                          to={getCategoryLink(cat)}
                          className={`ArticleTwo-catTile ${isActive ? 'is-active' : ''}`}
                        >
                          <span className="ArticleTwo-catTileLeft">
                            <span className="ArticleTwo-catIndex">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="ArticleTwo-catName">{cat}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Card 2: Direct Live News */}
              <div className="ArticleTwo-sidebar-card ArticleTwo-sidebar-card--premium">
                <div className="ArticleTwo-sidebar-head">
                  <div>
                    <h3 className="ArticleTwo-sidebar-title">Latest News</h3>
                    <p className="ArticleTwo-sidebar-sub">Direct stories from database</p>
                  </div>
                </div>
                {allNews.length > 0 ? (
                  <div className="ArticleTwo-related-list">
                    {allNews.slice(0, 5).map((item, idx) => {
                      const itemId = item._id || item.id;
                      const thumb = resolveNewsImage(item.image, [post1, post2, post3][idx % 3]);
                      return (
                        <Link
                          key={itemId}
                          to={getArticleLink(item)}
                          className="ArticleTwo-related-item"
                        >
                          <img
                            src={thumb}
                            alt={item.title}
                            className="ArticleTwo-related-thumb"
                          />
                          <div className="ArticleTwo-related-info">
                            <span className="ArticleTwo-related-cat">
                              {item.category || 'News'}
                            </span>
                            <h4 className="ArticleTwo-related-title">{item.title}</h4>
                            <span className="ArticleTwo-related-time">
                              {formatDisplayDate(item) || 'Recent'}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>
                    No published news available yet.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default ArticleTwo;