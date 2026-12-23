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

const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const PinterestIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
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

  const handleCopyLink = (e) => {
    e.preventDefault();
    if (navigator.clipboard && window.location.href) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const renderShareButtons = () => (
    <div className="ArticleTwo-share-row" aria-label="Share this article">
      <a
        href="#share-facebook"
        className="ArticleTwo-share-btn"
        aria-label="Share on Facebook"
      >
        <FacebookIcon />
      </a>
      <a
        href="#share-x"
        className="ArticleTwo-share-btn"
        aria-label="Share on X"
      >
        <XSocialIcon />
      </a>
      <a
        href="#share-linkedin"
        className="ArticleTwo-share-btn"
        aria-label="Share on LinkedIn"
      >
        <LinkedInIcon />
      </a>
      <a
        href="#share-pinterest"
        className="ArticleTwo-share-btn"
        aria-label="Share on Pinterest"
      >
        <PinterestIcon />
      </a>
      <a
        href="mailto:Desk@rknodisha.com"
        className="ArticleTwo-share-btn"
        aria-label="Share via Email"
      >
        <MailIcon />
      </a>
      <button
        type="button"
        onClick={handleCopyLink}
        className={`ArticleTwo-share-btn ${copiedLink ? 'is-copied' : ''}`}
        aria-label="Copy article link"
        title={copiedLink ? 'Link copied!' : 'Copy link'}
      >
        <LinkIcon />
      </button>
      {copiedLink && <span className="ArticleTwo-copied-pill">Copied!</span>}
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