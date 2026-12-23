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
} from "../../utils/newsStore";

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
          document.title = resolved.metaTitle || resolved.title || "RKN Odisha";
          return;
        }

        if (decodedSlug) {
          const matched = findArticleBySlug(list, decodedCategory, decodedSlug);
          if (matched) {
            const resolved = await trackOnce(matched._id || matched.id, matched);
            if (!active) return;
            setArticle(resolved);
            document.title = resolved.metaTitle || resolved.title || "RKN Odisha";
            return;
          }
        }

        if (decodedCategory) {
          const matches = filterNewsByCategory(list, decodedCategory);
          const picked = matches[0] || list[0] || null;
          setArticle(picked);
          if (picked) document.title = picked.metaTitle || picked.title || "RKN Odisha";
          return;
        }

        const fallback = list[0] || null;
        setArticle(fallback);
        if (fallback) document.title = fallback.metaTitle || fallback.title || "RKN Odisha";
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
