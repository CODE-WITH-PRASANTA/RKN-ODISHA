const mongoose = require("mongoose");
const NewsComment = require("../model/newsCommentModel");
const News = require("../model/newsModel");

const slugifyTitle = (text = "") =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/&amp;/g, "and")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const resolveNews = async (idOrSlug) => {
  const key = String(idOrSlug || "").trim();
  if (!key) return null;
  if (mongoose.Types.ObjectId.isValid(key)) {
    const byId = await News.findById(key);
    if (byId) return byId;
  }
  const targetSlug = slugifyTitle(decodeURIComponent(key));
  if (!targetSlug) return null;
  const all = await News.find({}).select("_id title category");
  return all.find((n) => slugifyTitle(n.title) === targetSlug) || null;
};

const formatArticleNo = (newsId) => {
  const raw = String(newsId || "");
  return raw ? `ART-${raw.slice(-5).toUpperCase()}` : "ART-00000";
};

const getPublishedCommentsByNews = async (req, res) => {
  try {
    const news = await resolveNews(req.params.idOrSlug);
    if (!news) {
      return res.status(200).json({ success: true, data: [] });
    }
    const comments = await NewsComment.find({
      newsId: news._id,
      status: "Published",
    }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: comments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createNewsComment = async (req, res) => {
  try {
    const { newsId, newsSlug, author, email, body, status, fromAdmin } = req.body || {};

    const news = await resolveNews(newsId || newsSlug);
    if (!news) {
      return res.status(404).json({ success: false, message: "News article not found" });
    }

    const cleanAuthor = String(author || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanBody = String(body || "").trim();

    if (!cleanAuthor) {
      return res.status(400).json({ success: false, message: "Your name is required" });
    }
    if (!cleanBody) {
      return res.status(400).json({ success: false, message: "Comment text is required" });
    }

    // Prevent duplicate comments on the same news article
    const duplicate = await NewsComment.findOne({
      newsId: news._id,
      body: cleanBody,
      $or: [
        ...(cleanEmail ? [{ email: cleanEmail }] : []),
        { author: new RegExp(`^${cleanAuthor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      ],
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Duplicate comment detected for this news article.",
      });
    }

    const resolvedStatus =
      fromAdmin && (status === "Published" || status === "Draft") ? status : "Draft";

    const comment = await NewsComment.create({
      newsId: news._id,
      newsTitle: news.title || "",
      newsSlug: slugifyTitle(news.title),
      articleNo: formatArticleNo(news._id),
      author: cleanAuthor,
      email: cleanEmail,
      body: cleanBody,
      status: resolvedStatus,
    });

    return res.status(201).json({
      success: true,
      message: "Thank you for your comment!",
      data: comment,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllNewsComments = async (req, res) => {
  try {
    const { status, newsId, search } = req.query;
    const filter = {};
    if (status === "Draft" || status === "Published") {
      filter.status = status;
    }
    if (newsId && mongoose.Types.ObjectId.isValid(newsId)) {
      filter.newsId = newsId;
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim(), "i");
      filter.$or = [
        { author: rx },
        { email: rx },
        { newsTitle: rx },
        { articleNo: rx },
        { body: rx },
      ];
    }

    const comments = await NewsComment.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: comments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateNewsComment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid comment ID" });
    }
    const existing = await NewsComment.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }

    const { author, email, body, status } = req.body || {};
    if (author !== undefined && String(author).trim()) {
      existing.author = String(author).trim();
    }
    if (email !== undefined) {
      existing.email = String(email).trim().toLowerCase();
    }
    if (body !== undefined && String(body).trim()) {
      existing.body = String(body).trim();
    }
    if (status === "Draft" || status === "Published") {
      existing.status = status;
    }

    await existing.save();
    return res.status(200).json({ success: true, data: existing });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const toggleNewsCommentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid comment ID" });
    }
    const existing = await NewsComment.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }

    const requested = req.body?.status;
    existing.status =
      requested === "Draft" || requested === "Published"
        ? requested
        : existing.status === "Published"
        ? "Draft"
        : "Published";

    await existing.save();
    return res.status(200).json({ success: true, data: existing });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteNewsComment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid comment ID" });
    }
    const deleted = await NewsComment.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }
    return res.status(200).json({ success: true, message: "Comment deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const bulkDeleteNewsComments = async (req, res) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (!validIds.length) {
      return res.status(400).json({ success: false, message: "No valid comment IDs provided" });
    }
    await NewsComment.deleteMany({ _id: { $in: validIds } });
    return res.status(200).json({ success: true, message: "Comments deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPublishedCommentsByNews,
  createNewsComment,
  getAllNewsComments,
  updateNewsComment,
  toggleNewsCommentStatus,
  deleteNewsComment,
  bulkDeleteNewsComments,
};
