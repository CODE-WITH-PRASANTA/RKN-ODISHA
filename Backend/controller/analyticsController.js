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

const safeCount = (model, query = {}) =>
  model.countDocuments(query).catch(() => 0);

const getAnalyticsOverview = async (_req, res) => {
  try {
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
      totalSponsored,
      totalAuthors,
      totalVideos,
      newsDocs,
      pageDocs,
      seoDocs,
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
      safeCount(SponsoredContent),
      safeCount(Author),
      safeCount(YoutubeVideo),
      News.find({ status: { $ne: "Trash" } })
        .select("title category status views createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
        .catch(() => []),
      Page.find({})
        .select("title slug status metaTitle metaDescription metaKeywords date updatedAt")
        .sort({ date: -1 })
        .limit(50)
        .lean()
        .catch(() => []),
      SeoEntry.find({})
        .select("page slug title description keywords status date")
        .sort({ date: -1 })
        .limit(50)
        .lean()
        .catch(() => []),
    ]);

    const totalViews = newsDocs.reduce((sum, item) => sum + (Number(item?.views) || 0), 0);

    // Category distribution from newsDocs
    const categoryMap = {};
    for (const item of newsDocs) {
      const cat = item?.category || "Uncategorized";
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    }
    const categoryBreakdown = Object.entries(categoryMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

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
            categories: totalCategories,
            activeCategories,
            products: totalProducts,
            advertisements: totalAds,
            sponsored: totalSponsored,
            authors: totalAuthors,
            youtubeVideos: totalVideos,
          },
        },
        categoryBreakdown,
        recentNews: newsDocs.slice(0, 5),
        recentPages: pageDocs.slice(0, 5),
        recentSeo: seoDocs.slice(0, 5),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAnalyticsOverview };
