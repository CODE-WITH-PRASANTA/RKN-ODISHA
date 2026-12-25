const News = require("../model/newsModel");
const Page = require("../model/pageModel");
const SeoEntry = require("../model/seoEntryModel");
const SeoSettings = require("../model/seoSettingsModel");
const Category = require("../model/categoryModel");
const Product = require("../model/productModel");
const Advertisement = require("../model/advertisementModel");
const SponsoredContent = require("../model/sponsoredContentModel");
const Author = require("../model/authorModel");
const YoutubeVideo = require("../model/youtubeVideoModel");
const BreakingNews = require("../model/breakingNewsModel");
const NewsComment = require("../model/newsCommentModel");
const Gallery = require("../model/galleryModel");
const Enquiry = require("../model/enquiryModel");
const Order = require("../model/orderModel");
const User = require("../model/userModel");

const safeCount = (model, query = {}) =>
  model.countDocuments(query).catch(() => 0);

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const formatKey = (date) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const formatShortLabel = (date) =>
  new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

const resolveDateRange = (query = {}) => {
  const range = String(query.range || "30d").toLowerCase();
  const now = new Date();
  const to = endOfDay(now);

  if (range === "today") {
    return { range: "today", from: startOfDay(now), to };
  }
  if (range === "7d") {
    const from = startOfDay(now);
    from.setDate(from.getDate() - 6);
    return { range: "7d", from, to };
  }
  if (range === "90d") {
    const from = startOfDay(now);
    from.setDate(from.getDate() - 89);
    return { range: "90d", from, to };
  }
  if (range === "custom" && query.from && query.to) {
    const f = new Date(query.from);
    const t = new Date(query.to);
    if (!Number.isNaN(f.getTime()) && !Number.isNaN(t.getTime())) {
      const fromDate = f <= t ? startOfDay(f) : startOfDay(t);
      const toDate = f <= t ? endOfDay(t) : endOfDay(f);
      return { range: "custom", from: fromDate, to: toDate };
    }
  }

  const from = startOfDay(now);
  from.setDate(from.getDate() - 29);
  return { range: "30d", from, to };
};

const calcGrowthPercent = (current, previous) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

const getAnalyticsOverview = async (req, res) => {
  try {
    const { range, from, to } = resolveDateRange(req.query);
    const rangeMs = Math.max(86400000, to.getTime() - from.getTime() + 1);
    const prevTo = new Date(from.getTime() - 1);
    const prevFrom = new Date(prevTo.getTime() - rangeMs + 1);

    const [
      totalNews,
      publishedNews,
      draftNews,
      scheduledNews,
      archivedNews,
      trashedNews,
      featuredNews,
      totalPages,
      publishedPages,
      totalSeoEntries,
      activeSeoEntries,
      seoSettings,
      totalCategories,
      activeCategories,
      totalProducts,
      totalAds,
      activeAds,
      totalSponsored,
      totalAuthors,
      totalUsers,
      totalVideos,
      totalBreaking,
      activeBreaking,
      totalComments,
      pendingComments,
      totalGallery,
      totalEnquiries,
      totalOrders,
      allNewsDocs,
      pageDocs,
      seoDocs,
      categoryDocs,
      breakingDocs,
      authorDocs,
    ] = await Promise.all([
      safeCount(News),
      safeCount(News, { status: "Published" }),
      safeCount(News, { status: "Draft" }),
      safeCount(News, { status: "Scheduled" }),
      safeCount(News, { status: "Archived" }),
      safeCount(News, { status: "Trash" }),
      safeCount(News, { featured: true, status: { $ne: "Trash" } }),
      safeCount(Page),
      safeCount(Page, { status: "Published" }),
      safeCount(SeoEntry),
      safeCount(SeoEntry, { status: "Active" }),
      SeoSettings.findOne({ key: "global" }).lean().catch(() => null),
      safeCount(Category),
      safeCount(Category, { status: "Active" }),
      safeCount(Product),
      safeCount(Advertisement),
      safeCount(Advertisement, { status: "Active" }),
      safeCount(SponsoredContent),
      safeCount(Author),
      safeCount(User),
      safeCount(YoutubeVideo),
      safeCount(BreakingNews),
      safeCount(BreakingNews, { status: "Active" }),
      safeCount(NewsComment),
      safeCount(NewsComment, { status: { $in: ["Draft", "Pending"] } }),
      safeCount(Gallery),
      safeCount(Enquiry),
      safeCount(Order),
      News.find({ status: { $ne: "Trash" } })
        .select("title category status views author featured publishDate createdAt updatedAt image")
        .sort({ createdAt: -1 })
        .lean()
        .catch(() => []),
      Page.find({})
        .select("title slug status metaTitle metaDescription metaKeywords date updatedAt createdAt")
        .sort({ updatedAt: -1, date: -1 })
        .limit(30)
        .lean()
        .catch(() => []),
      SeoEntry.find({})
        .select("page slug title description keywords status date")
        .sort({ date: -1 })
        .limit(30)
        .lean()
        .catch(() => []),
      Category.find({})
        .select("name status createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(30)
        .lean()
        .catch(() => []),
      BreakingNews.find({})
        .select("title category status date createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(15)
        .lean()
        .catch(() => []),
      Author.find({})
        .select("name designation status createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(15)
        .lean()
        .catch(() => []),
    ]);

    const totalViews = allNewsDocs.reduce((sum, item) => sum + (Number(item?.views) || 0), 0);

    // Build distinct category count combining Category collection + unique news categories
    const categoryNameSet = new Set();
    categoryDocs.forEach((c) => {
      if (c?.name) categoryNameSet.add(String(c.name).trim().toLowerCase());
    });
    const categoryMap = {};
    for (const item of allNewsDocs) {
      const cat = String(item?.category || "Uncategorized").trim() || "Uncategorized";
      categoryNameSet.add(cat.toLowerCase());
      if (!categoryMap[cat]) {
        categoryMap[cat] = { name: cat, count: 0, published: 0, draft: 0, views: 0 };
      }
      categoryMap[cat].count += 1;
      if (item.status === "Published") categoryMap[cat].published += 1;
      if (item.status === "Draft") categoryMap[cat].draft += 1;
      categoryMap[cat].views += Number(item?.views) || 0;
    }

    const totalDistinctCategories = Math.max(totalCategories, categoryNameSet.size);
    const totalActiveNews = allNewsDocs.length;

    const categoryBreakdown = Object.values(categoryMap)
      .map((entry) => ({
        ...entry,
        percentage:
          totalActiveNews > 0
            ? Number(((entry.count / totalActiveNews) * 100).toFixed(1))
            : 0,
      }))
      .sort((a, b) => b.count - a.count || b.views - a.views);

    // Filter current period and previous period docs for real comparison
    const getItemDate = (item) => new Date(item?.createdAt || item?.publishDate || Date.now());

    const currentPeriodNews = allNewsDocs.filter((item) => {
      const d = getItemDate(item);
      return d >= from && d <= to;
    });
    const prevPeriodNews = allNewsDocs.filter((item) => {
      const d = getItemDate(item);
      return d >= prevFrom && d <= prevTo;
    });

    const currentPeriodViews = currentPeriodNews.reduce(
      (sum, item) => sum + (Number(item?.views) || 0),
      0
    );
    const prevPeriodViews = prevPeriodNews.reduce(
      (sum, item) => sum + (Number(item?.views) || 0),
      0
    );
    const currentPublished = currentPeriodNews.filter((i) => i.status === "Published").length;
    const prevPublished = prevPeriodNews.filter((i) => i.status === "Published").length;

    // Build date-wise timeline buckets (cap to max 90 days cleanly)
    const dayCount = Math.min(
      90,
      Math.max(1, Math.round((to.getTime() - from.getTime()) / 86400000) + 1)
    );
    const timelineMap = {};
    const timelineKeys = [];
    for (let i = 0; i < dayCount; i++) {
      const d = new Date(from);
      d.setDate(d.getDate() + i);
      const key = formatKey(d);
      timelineKeys.push(key);
      timelineMap[key] = {
        date: key,
        label: formatShortLabel(d),
        articles: 0,
        published: 0,
        draft: 0,
        views: 0,
      };
    }

    for (const item of currentPeriodNews) {
      const key = formatKey(getItemDate(item));
      if (!timelineMap[key]) continue;
      timelineMap[key].articles += 1;
      if (item.status === "Published") timelineMap[key].published += 1;
      if (item.status === "Draft") timelineMap[key].draft += 1;
      timelineMap[key].views += Number(item?.views) || 0;
    }

    const timeline = timelineKeys.map((k) => timelineMap[k]);

    // Author activity breakdown
    const authorMap = {};
    for (const item of allNewsDocs) {
      const name = String(item?.author || "Admin").trim() || "Admin";
      if (!authorMap[name]) {
        authorMap[name] = { name, articles: 0, published: 0, draft: 0, views: 0 };
      }
      authorMap[name].articles += 1;
      if (item.status === "Published") authorMap[name].published += 1;
      if (item.status === "Draft") authorMap[name].draft += 1;
      authorMap[name].views += Number(item?.views) || 0;
    }
    const authorActivity = Object.values(authorMap)
      .sort((a, b) => b.articles - a.articles || b.views - a.views)
      .slice(0, 8);

    // Top 10 most-viewed articles
    const topArticles = [...allNewsDocs]
      .sort((a, b) => (Number(b?.views) || 0) - (Number(a?.views) || 0))
      .slice(0, 10)
      .map((item) => ({
        id: item._id?.toString(),
        title: item.title,
        category: item.category || "Uncategorized",
        author: item.author || "Admin",
        status: item.status,
        views: Number(item?.views) || 0,
        featured: Boolean(item.featured),
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }));

    // Content status breakdown for comparison chart
    const statusBreakdown = [
      { key: "Published", label: "Published", count: publishedNews, color: "#16a34a" },
      { key: "Draft", label: "Draft", count: draftNews, color: "#f59e0b" },
      { key: "Scheduled", label: "Pending / Scheduled", count: scheduledNews, color: "#2563eb" },
      { key: "Trash", label: "Trash", count: trashedNews, color: "#dc2626" },
    ];

    // Unified recent activities feed from actual DB records
    const activities = [];
    for (const n of allNewsDocs.slice(0, 10)) {
      const updated = n.updatedAt && new Date(n.updatedAt) > new Date(n.createdAt || 0);
      activities.push({
        id: `news-${n._id}`,
        type: n.status === "Published" ? "published" : updated ? "updated" : "news",
        title: n.title,
        meta: `${n.category || "News"} • ${n.status} • ${n.author || "Admin"}`,
        timestamp: n.updatedAt || n.createdAt,
        link: `/news/add?edit=${n._id}`,
      });
    }
    for (const b of breakingDocs.slice(0, 5)) {
      activities.push({
        id: `breaking-${b._id}`,
        type: "breaking",
        title: b.title,
        meta: `Breaking News • ${b.category || "Alert"} • ${b.status}`,
        timestamp: b.updatedAt || b.createdAt,
        link: "/breaking-news",
      });
    }
    for (const c of categoryDocs.slice(0, 5)) {
      activities.push({
        id: `cat-${c._id}`,
        type: "category",
        title: `Category: ${c.name}`,
        meta: `Category • ${c.status || "Active"}`,
        timestamp: c.updatedAt || c.createdAt,
        link: "/news",
      });
    }
    for (const p of pageDocs.slice(0, 4)) {
      activities.push({
        id: `page-${p._id}`,
        type: "page",
        title: p.title,
        meta: `Custom Page • ${p.status}`,
        timestamp: p.updatedAt || p.createdAt || p.date,
        link: "/pages",
      });
    }
    for (const a of authorDocs.slice(0, 4)) {
      activities.push({
        id: `author-${a._id}`,
        type: "author",
        title: `Author: ${a.name}`,
        meta: `${a.designation || "Reporter"} • ${a.status || "Active"}`,
        timestamp: a.updatedAt || a.createdAt,
        link: "/authors-reporters",
      });
    }

    const recentActivities = activities
      .filter((a) => a.timestamp)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 12);

    // SEO completeness score
    const seoConfiguredChecks = [
      Boolean(seoSettings?.title),
      Boolean(seoSettings?.description),
      Boolean(seoSettings?.defaultKeywords),
      Boolean(seoSettings?.metaKeywords),
      activeSeoEntries > 0,
    ];
    const seoHealthPercent = Math.round(
      (seoConfiguredChecks.filter(Boolean).length / seoConfiguredChecks.length) * 100
    );

    // Backward-compatible stats array for existing Analysis page
    const stats = [
      {
        title: "Total News Views",
        value: totalViews,
        growth: totalNews > 0 ? Number(((publishedNews / totalNews) * 100).toFixed(1)) : 0,
        icon: "views",
      },
      {
        title: "Active SEO Pages",
        value: activeSeoEntries,
        growth: seoHealthPercent,
        icon: "visitors",
      },
      {
        title: "Total News Articles",
        value: totalNews,
        growth: totalNews > 0 ? Number(((featuredNews / totalNews) * 100).toFixed(1)) : 0,
        icon: "articles",
      },
      {
        title: "Published Custom Pages",
        value: publishedPages,
        growth: totalPages > 0 ? Number(((publishedPages / totalPages) * 100).toFixed(1)) : 0,
        icon: "comments",
      },
    ];

    return res.status(200).json({
      success: true,
      data: {
        range: {
          key: range,
          from: formatKey(from),
          to: formatKey(to),
        },
        periodStats: {
          articles: currentPeriodNews.length,
          prevArticles: prevPeriodNews.length,
          articlesGrowth: calcGrowthPercent(currentPeriodNews.length, prevPeriodNews.length),
          published: currentPublished,
          prevPublished,
          publishedGrowth: calcGrowthPercent(currentPublished, prevPublished),
          views: currentPeriodViews,
          prevViews: prevPeriodViews,
          viewsGrowth: calcGrowthPercent(currentPeriodViews, prevPeriodViews),
        },
        stats,
        summary: {
          news: {
            total: totalNews,
            published: publishedNews,
            draft: draftNews,
            scheduled: scheduledNews,
            archived: archivedNews,
            trash: trashedNews,
            featured: featuredNews,
            totalViews,
          },
          pages: {
            total: totalPages,
            published: publishedPages,
            draft: Math.max(0, totalPages - publishedPages),
          },
          seo: {
            totalEntries: totalSeoEntries,
            activeEntries: activeSeoEntries,
            healthPercent: seoHealthPercent,
            hasAnalyticsScript: Boolean(seoSettings?.analytics),
          },
          ecosystem: {
            categories: totalDistinctCategories,
            activeCategories,
            products: totalProducts,
            advertisements: totalAds,
            activeAdvertisements: activeAds,
            sponsored: totalSponsored,
            authors: totalAuthors,
            users: totalUsers,
            youtubeVideos: totalVideos,
            breakingNews: totalBreaking,
            activeBreakingNews: activeBreaking,
            comments: totalComments,
            pendingComments,
            gallery: totalGallery,
            enquiries: totalEnquiries,
            orders: totalOrders,
          },
        },
        timeline,
        statusBreakdown,
        categoryBreakdown,
        topArticles,
        authorActivity,
        recentActivities,
        recentNews: allNewsDocs.slice(0, 8),
        recentPages: pageDocs.slice(0, 5),
        recentSeo: seoDocs.slice(0, 5),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAnalyticsOverview };
