const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "https://pub-ca88a684069d4094b5da71b608770188.r2.dev").replace(/\/+$/, "");

let cachedNews = null;
let pendingPromise = null;

export const resolveNewsImage = (src, fallback = "") => {
  if (!src) return fallback;
  const s = String(src).trim();
  if (!s) return fallback;
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i.test(s)) {
    return s.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i, `${R2_PUBLIC_URL}/uploads/`);
  }
  if (/^(https?:|data:|blob:)/i.test(s)) return s;
  return `${R2_PUBLIC_URL}/${s.replace(/^\/+/, "")}`;
};

export const stripHtml = (html = "") => {
  if (!html) return "";
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
};

export const isNewsActive = (item) => {
  if (!item || item.status !== "Published") return false;
  if (item.expiryDate) {
    const exp = new Date(`${item.expiryDate}T${item.expiryTime || "23:59"}`);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < Date.now()) {
      return false;
    }
  }
  return true;
};

export async function fetchPublishedNews(force = false) {
  if (!force && Array.isArray(cachedNews)) {
    return cachedNews;
  }
  if (!force && pendingPromise) {
    return pendingPromise;
  }

  pendingPromise = fetch(`${API_BASE}/news?status=Published`)
    .then((res) => (res.ok ? res.json() : []))
    .then((data) => {
      const list = Array.isArray(data) ? data.filter(isNewsActive) : [];
      cachedNews = list;
      return list;
    })
    .catch(() => [])
    .finally(() => {
      pendingPromise = null;
    });

  return pendingPromise;
}

export async function fetchActiveAdvertisements() {
  try {
    const res = await fetch(`${API_BASE}/advertisements`);
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data) ? data : [];
    const today = new Date().toLocaleDateString("en-CA");
    return list.filter((ad) => {
      if (!ad || ad.status !== "Active" || ad.isLive === false) return false;
      if (ad.endDate && String(ad.endDate).slice(0, 10) < today) return false;
      return true;
    });
  } catch {
    return [];
  }
}

export async function fetchNewsById(id, track = false) {
  if (!id) return null;
  try {
    const suffix = track ? "?track=1" : "";
    const res = await fetch(`${API_BASE}/news/${encodeURIComponent(id)}${suffix}`);
    if (!res.ok) return null;
    const item = await res.json();
    return item && (item._id || item.id) ? item : null;
  } catch {
    return null;
  }
}

export async function fetchPublishedCommentsByNews(idOrSlug) {
  if (!idOrSlug) return [];
  try {
    const res = await fetch(`${API_BASE}/news-comments/news/${encodeURIComponent(idOrSlug)}`);
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function postNewsComment(id, payload) {
  if (!id) throw new Error("Missing article ID");
  const res = await fetch(`${API_BASE}/news-comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newsId: id, ...payload }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.message || "Failed to post comment");
  return json;
}

const canonicalCat = (val = "") => {
  const s = String(val || "")
    .trim()
    .toLowerCase()
    .replace(/&amp;/g, "&");
  if (s === "opinion" || s === "opinions") return "opinions";
  if (s === "poltics" || s === "politics") return "politics";
  if (s === "arts" || s === "arts & entertainments" || s === "arts & entertainment" || s === "entertainments") {
    return "arts-entertainments";
  }
  return s;
};

export function filterNewsByCategory(list = [], category = "") {
  const target = canonicalCat(category);
  if (!target || target === "all" || target === "latest") {
    return Array.isArray(list) ? list : [];
  }
  if (target === "trending") {
    return [...(list || [])].sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0));
  }
  return (list || []).filter((item) => {
    const itemCat = canonicalCat(item.category);
    if (itemCat === target) return true;
    if (
      target === "arts-entertainments" &&
      String(item.category || "").toLowerCase().includes("art")
    ) {
      return true;
    }
    return false;
  });
}

export function formatTimeAgo(item) {
  const raw = item?.createdAt || (item?.publishDate ? `${item.publishDate}T${item.publishTime || "00:00"}` : "");
  if (!raw) return "Just now";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return item?.publishDate || "Recent";
  const diffSec = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 1000));
  if (diffSec < 60) return `${Math.max(1, diffSec)}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}min`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d`;
  const diffMo = Math.floor(diffDay / 30);
  if (diffMo < 12) return `${diffMo}mo`;
  return `${Math.floor(diffMo / 12)}yr`;
}

export function formatDisplayDate(item) {
  const raw = item?.publishDate || item?.createdAt;
  if (!raw) return "";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return String(raw);
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const slugifyNews = (text = "") =>
  String(text || "")
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/&amp;/g, "and")
    .replace(/&/g, "and")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "news";

export function findArticleBySlug(list = [], category = "", slug = "") {
  const safeDecode = (v) => {
    try {
      return decodeURIComponent(String(v || ""));
    } catch {
      return String(v || "");
    }
  };
  const decodedSlug = safeDecode(slug);
  const decodedCategory = safeDecode(category);
  const targetSlug = slugifyNews(decodedSlug);
  if (!targetSlug) return null;
  const inCat = decodedCategory ? filterNewsByCategory(list, decodedCategory) : list;
  const exactInCat = inCat.find(
    (item) =>
      slugifyNews(item.title) === targetSlug ||
      String(item._id || item.id) === String(decodedSlug)
  );
  if (exactInCat) return exactInCat;
  return (
    list.find(
      (item) =>
        slugifyNews(item.title) === targetSlug ||
        String(item._id || item.id) === String(decodedSlug)
    ) || null
  );
}

const toAsciiSlug = (text = "") =>
  String(text || "")
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/&amp;/g, "and")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function getArticleLink(item) {
  if (!item) return "/article";
  if (item.link && !String(item.link).startsWith("#")) return item.link;
  const id = item._id || item.id;
  if (!id && !item.title) return "/article";
  const catSlug = toAsciiSlug(item.category || "news") || "news";
  const rawTitle = String(item.title || "").trim();
  const hasNonAscii = /[^\x00-\x7F]/.test(rawTitle);
  const asciiTitle = toAsciiSlug(rawTitle);
  // Use clean short ID for Odia titles so shared WhatsApp/Facebook links never turn into %E0%AC%...
  const finalSlug = hasNonAscii || !asciiTitle ? String(id || "news") : asciiTitle.slice(0, 80).replace(/-+$/g, "");
  return `/${catSlug}/${finalSlug}`;
}

export function getCategoryLink(category = "") {
  const clean = String(category || "").trim();
  if (!clean) return "/startegy";
  return `/startegy/${encodeURIComponent(clean)}`;
}
