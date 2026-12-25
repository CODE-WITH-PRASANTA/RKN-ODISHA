const express = require("express");
const mongoose = require("mongoose");
const News = require("../model/newsModel");

const router = express.Router();

const SITE_NAME = "RKN ODISHA";
const DEFAULT_SITE_URL = (process.env.SITE_URL || "https://rknodisha.in").replace(/\/+$/, "");
const R2_PUBLIC_URL = (
  process.env.R2_PUBLIC_URL || "https://pub-ca88a684069d4094b5da71b608770188.r2.dev"
).replace(/\/+$/, "");
const DEFAULT_IMAGE = `${DEFAULT_SITE_URL}/logo.png`;
const DEFAULT_DESCRIPTION =
  "RKN ODISHA is a digital Odia news channel delivering the latest Odisha news, breaking news, politics, local news, Bhubaneswar news, crime, entertainment, business, education and current affairs.";

const safeDecode = (value = "") => {
  try {
    return decodeURIComponent(String(value || ""));
  } catch {
    return String(value || "");
  }
};

const slugifyNews = (text = "") =>
  safeDecode(text)
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/&amp;/g, "and")
    .replace(/&/g, "and")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "news";

const stripHtml = (html = "") =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();

const escapeHtml = (value = "") =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const resolveAbsoluteImage = (raw = "") => {
  if (!raw) return DEFAULT_IMAGE;
  const s = String(raw).trim();
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i.test(s)) {
    return s.replace(
      /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i,
      `${R2_PUBLIC_URL}/uploads/`
    );
  }
  if (/^https?:\/\//i.test(s)) return s;
  return `${R2_PUBLIC_URL}/${s.replace(/^\/+/, "")}`;
};

const isCrawler = (userAgent = "") =>
  /facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|pinterest|googlebot|bingbot/i.test(
    userAgent
  );

const findArticle = async ({ id, category, slug }) => {
  if (id && mongoose.Types.ObjectId.isValid(id)) {
    const byId = await News.findById(id).lean();
    if (byId) return byId;
  }

  const targetSlug = slugifyNews(slug || "");
  if (!targetSlug) return null;

  if (mongoose.Types.ObjectId.isValid(slug)) {
    const bySlugId = await News.findById(slug).lean();
    if (bySlugId) return bySlugId;
  }

  const allPublished = await News.find({ status: "Published" })
    .sort({ createdAt: -1 })
    .lean();

  const catSlug = category ? slugifyNews(category) : "";
  if (catSlug) {
    const exact = allPublished.find(
      (item) =>
        slugifyNews(item.category) === catSlug &&
        slugifyNews(item.title) === targetSlug
    );
    if (exact) return exact;
  }

  return (
    allPublished.find((item) => slugifyNews(item.title) === targetSlug) || null
  );
};

const detectImageMime = (url = "") => {
  const clean = String(url).split("?")[0].toLowerCase();
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
};

const renderOgHtml = ({ title, description, image, url, type = "article", redirectUrl = "" }) => {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeImg = escapeHtml(image);
  const safeUrl = escapeHtml(url);
  const safeMime = escapeHtml(detectImageMime(image));
  const safeRedirect = redirectUrl ? escapeHtml(redirectUrl) : "";

  return `<!doctype html>
<html lang="or">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <link rel="canonical" href="${safeUrl}" />

    <meta property="og:type" content="${escapeHtml(type)}" />
    <meta property="og:locale" content="or_IN" />
    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:image" content="${safeImg}" />
    <meta property="og:image:secure_url" content="${safeImg}" />
    <meta property="og:image:type" content="${safeMime}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${safeTitle}" />
    <meta property="og:url" content="${safeUrl}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${safeImg}" />
    ${safeRedirect ? `<meta http-equiv="refresh" content="0; url=${safeRedirect}" />` : ""}
  </head>
  <body>
    <h1>${safeTitle}</h1>
    <p>${safeDesc}</p>
    ${safeImg ? `<img src="${safeImg}" alt="${safeTitle}" />` : ""}
    ${
      safeRedirect
        ? `<script>window.location.replace(${JSON.stringify(redirectUrl)});</script>
           <p><a href="${safeRedirect}">Open article</a></p>`
        : ""
    }
  </body>
</html>`;
};

const toAsciiSlug = (text = "") =>
  String(text || "")
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/&amp;/g, "and")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const buildCanonicalPath = (article) => {
  const id = article._id ? article._id.toString() : "";
  const catSlug = toAsciiSlug(article.category || "news") || "news";
  const rawTitle = String(article.title || "").trim();
  const hasNonAscii = /[^\x00-\x7F]/.test(rawTitle);
  const asciiTitle = toAsciiSlug(rawTitle);
  const finalSlug = hasNonAscii || !asciiTitle ? id : asciiTitle.slice(0, 80).replace(/-+$/g, "");
  return `/${catSlug}/${finalSlug}`;
};

const handleOgRequest = async (req, res) => {
  try {
    const id = req.query.id || "";
    const category = req.params.category || req.query.category || "";
    const slug = req.params.slug || req.query.slug || "";

    const article = await findArticle({ id, category, slug });
    const siteBase = (req.query.origin || DEFAULT_SITE_URL).replace(/\/+$/, "");

    if (!article) {
      return res
        .status(200)
        .type("html")
        .send(
          renderOgHtml({
            title: `${SITE_NAME} | Latest Odisha News & Breaking News`,
            description: DEFAULT_DESCRIPTION,
            image: DEFAULT_IMAGE,
            url: `${siteBase}/`,
            type: "website",
            redirectUrl: isCrawler(req.get("user-agent")) ? "" : `${siteBase}/`,
          })
        );
    }

    const canonicalPath = buildCanonicalPath(article);
    const canonicalUrl = `${siteBase}${canonicalPath}`;
    const title = article.metaTitle || article.title || SITE_NAME;
    const rawDesc =
      article.metaDescription || stripHtml(article.content || "").slice(0, 180) || DEFAULT_DESCRIPTION;
    const rawImage =
      article.image ||
      (Array.isArray(article.gallery) && article.gallery.length > 0 ? article.gallery[0] : "");
    const image = resolveAbsoluteImage(rawImage);

    const bot = isCrawler(req.get("user-agent"));

    // Real visitors clicking a shared link go straight to the Frontend article page
    if (!bot && (req.path.startsWith("/share") || req.query.redirect === "1" || (req.params.category && req.params.slug))) {
      return res.redirect(302, canonicalUrl);
    }

    // Always use the public frontend domain (rknodisha.in) for og:url & canonical
    // so Facebook/WhatsApp display rknodisha.in instead of backend.rknodisha.in.
    res
      .status(200)
      .type("html")
      .set("Cache-Control", "public, max-age=300")
      .send(
        renderOgHtml({
          title,
          description: rawDesc,
          image,
          url: canonicalUrl,
          type: "article",
          redirectUrl: bot ? "" : canonicalUrl,
        })
      );
  } catch (error) {
    res.status(500).json({ message: "Failed to generate OG metadata", error: error.message });
  }
};

const RESERVED_PREFIXES = new Set(["api", "uploads", "share", "favicon.ico", "robots.txt"]);

router.get("/api/og/article", handleOgRequest);
router.get("/share/:category/:slug", handleOgRequest);
router.get("/share/:slug", handleOgRequest);
router.get("/share", handleOgRequest);

// Clean /:category/:slug share URL (e.g. https://backend.rknodisha.in/chhendipada/news-name)
router.get("/:category/:slug", (req, res, next) => {
  if (RESERVED_PREFIXES.has(String(req.params.category || "").toLowerCase())) {
    return next();
  }
  return handleOgRequest(req, res, next);
});

module.exports = router;
