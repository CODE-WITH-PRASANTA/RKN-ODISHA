import React, { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import ArticleDetail from "../../Components/ArticleDetail/ArticleDetail";
import ArticleTwo from "../../Components/ArticleTwo/ArticleTwo";
import ArticleThree from "../../Components/ArticleThree/ArticleThree";
import ArticleComments from "../../Components/ArticleComments/ArticleComments";
import {
  fetchNewsById,
  fetchPublishedNews,
  filterNewsByCategory,
  findArticleBySlug,
  getArticleLink,
  resolveNewsImage,
  stripHtml,
} from "../../utils/newsStore";

const SITE_NAME = "RKN ODISHA";
const DEFAULT_SITE_URL = "https://rknodisha.in";
const DEFAULT_TITLE = "RKN ODISHA | Latest Odisha News, Odia News & Breaking News";
const DEFAULT_DESC =
  "RKN ODISHA is a digital Odia news channel delivering the latest Odisha news, breaking news, politics, local news, Bhubaneswar news, crime, entertainment, business, education and current affairs in Odia.";
const DEFAULT_IMAGE = `${DEFAULT_SITE_URL}/logo.png`;

const setMetaTag = (attr, key, content) => {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const setCanonicalLink = (href) => {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

const applyArticleMeta = (article) => {
  if (!article) return;

  const title = article.metaTitle || article.title || DEFAULT_TITLE;
  const description = (
    article.metaDescription ||
    stripHtml(article.content || "").slice(0, 180) ||
    DEFAULT_DESC
  ).trim();
  const image = resolveNewsImage(article.image, "") || DEFAULT_IMAGE;
  const path = getArticleLink(article);
  const origin =
    typeof window !== "undefined" && window.location.hostname.includes("rknodisha")
      ? window.location.origin
      : DEFAULT_SITE_URL;
  const canonicalUrl = path.startsWith("/") ? `${origin}${path}` : `${origin}/${path}`;

  document.title = title;
  setCanonicalLink(canonicalUrl);
  setMetaTag("name", "description", description);

  // Open Graph (Facebook / WhatsApp / LinkedIn)
  setMetaTag("property", "og:type", "article");
  setMetaTag("property", "og:site_name", SITE_NAME);
  setMetaTag("property", "og:title", title);
  setMetaTag("property", "og:description", description);
  setMetaTag("property", "og:image", image);
  setMetaTag("property", "og:image:secure_url", image);
  setMetaTag("property", "og:url", canonicalUrl);

  // Twitter / X Card
  setMetaTag("name", "twitter:card", "summary_large_image");
  setMetaTag("name", "twitter:title", title);
  setMetaTag("name", "twitter:description", description);
  setMetaTag("name", "twitter:image", image);
};

const restoreDefaultMeta = () => {
  document.title = DEFAULT_TITLE;
  setCanonicalLink(`${DEFAULT_SITE_URL}/`);
  setMetaTag("name", "description", DEFAULT_DESC);
  setMetaTag("property", "og:type", "website");
  setMetaTag("property", "og:site_name", SITE_NAME);
  setMetaTag("property", "og:title", "RKN ODISHA | Latest Odisha News & Odia Breaking News");
  setMetaTag("property", "og:description", DEFAULT_DESC);
  setMetaTag("property", "og:image", DEFAULT_IMAGE);
  setMetaTag("property", "og:url", `${DEFAULT_SITE_URL}/`);
  setMetaTag("name", "twitter:card", "summary_large_image");
  setMetaTag("name", "twitter:title", DEFAULT_TITLE);
  setMetaTag("name", "twitter:description", DEFAULT_DESC);
  setMetaTag("name", "twitter:image", DEFAULT_IMAGE);
};

const Article = () => {
  const { category, slug } = useParams();
  const [searchParams] = useSearchParams();
  const articleId = searchParams.get("id") || "";
  const decodedCategory = category ? decodeURIComponent(category) : "";
  const decodedSlug = slug ? decodeURIComponent(slug) : "";

  const [article, setArticle] = useState(null);
  const [allNews, setAllNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const trackedIdsRef = useRef(new Set());

  const trackOnce = async (id, fallbackObj) => {
    if (!id) return fallbackObj;
    if (trackedIdsRef.current.has(id)) {
      return (await fetchNewsById(id, false)) || fallbackObj;
    }
    trackedIdsRef.current.add(id);
    return (await fetchNewsById(id, true)) || fallbackObj;
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [articleId, decodedCategory, decodedSlug]);

  useEffect(() => {
    if (article) {
      applyArticleMeta(article);
    }
    return () => restoreDefaultMeta();
  }, [article]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setArticle(null);

    const load = async () => {
      try {
        const [single, list] = await Promise.all([
          articleId ? fetchNewsById(articleId) : Promise.resolve(null),
          fetchPublishedNews(true),
        ]);
        if (!active) return;
        setAllNews(list);

        if (single) {
          const resolved = await trackOnce(single._id || single.id, single);
          if (!active) return;
          setArticle(resolved);
          return;
        }

        if (decodedSlug) {
          const matched = findArticleBySlug(list, decodedCategory, decodedSlug);
          if (matched) {
            const resolved = await trackOnce(matched._id || matched.id, matched);
            if (!active) return;
            setArticle(resolved);
            return;
          }
        }

        if (decodedCategory) {
          const matches = filterNewsByCategory(list, decodedCategory);
          const picked = matches[0] || list[0] || null;
          setArticle(picked);
          return;
        }

        const fallback = list[0] || null;
        setArticle(fallback);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [articleId, decodedCategory, decodedSlug]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "grid",
          placeItems: "center",
          color: "#64748b",
          fontSize: "14px",
        }}
        role="status"
        aria-live="polite"
      >
        Loading story...
      </div>
    );
  }

  if (!article) {
    return (
      <div
        style={{
          minHeight: "50vh",
          display: "grid",
          placeItems: "center",
          color: "#64748b",
          fontSize: "15px",
        }}
      >
        Article not found.
      </div>
    );
  }

  return (
    <div>
      <ArticleDetail article={article} category={decodedCategory} />
      <ArticleTwo article={article} allNews={allNews} />
      <ArticleThree article={article} allNews={allNews} />
      <ArticleComments
        article={article}
        onCommentsChange={(nextComments) =>
          setArticle((prev) => (prev ? { ...prev, comments: nextComments } : prev))
        }
      />
    </div>
  );
};

export default Article;
