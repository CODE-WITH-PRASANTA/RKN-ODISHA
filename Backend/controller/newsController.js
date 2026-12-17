const mongoose = require("mongoose");
const News = require("../model/newsModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const parseTags = (raw) => {
  if (Array.isArray(raw)) return raw.map((t) => String(t).trim()).filter(Boolean);
  if (typeof raw !== "string") return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((t) => String(t).trim()).filter(Boolean);
    } catch {
      // fall back to comma-separated parsing
    }
  }
  return trimmed.split(",").map((t) => t.trim()).filter(Boolean);
};

const parseStringList = (raw) => {
  if (Array.isArray(raw)) return raw.map((v) => String(v || "").trim()).filter(Boolean);
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((v) => String(v || "").trim()).filter(Boolean);
  } catch {
    // ignore invalid JSON
  }
  return [];
};

const parseVideos = (raw) => {
  let list = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      list = [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter((v) => v && typeof v === "object" && String(v.url || "").trim())
    .map((v) => ({
      id: String(v.id || "").trim(),
      url: String(v.url || "").trim(),
      title: String(v.title || "").trim(),
      description: String(v.description || ""),
    }));
};

const escapeRegex = (val = "") => String(val).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getLocalDateTimeStrings = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
  };
};

const syncNewsLifecycle = async () => {
  try {
    const { date, time } = getLocalDateTimeStrings();

    const scheduledList = await News.find({
      status: "Scheduled",
      publishDate: { $nin: ["", null] },
    }).select("_id publishDate publishTime");

    const toPublishIds = scheduledList
      .filter((n) => n.publishDate < date || (n.publishDate === date && (n.publishTime || "00:00") <= time))
      .map((n) => n._id);

    if (toPublishIds.length) {
      await News.updateMany({ _id: { $in: toPublishIds } }, { $set: { status: "Published" } });
    }

    const expirableList = await News.find({
      status: { $ne: "Trash" },
      expiryDate: { $nin: ["", null] },
    }).select("_id expiryDate expiryTime");

    const toTrashIds = expirableList
      .filter((n) => n.expiryDate < date || (n.expiryDate === date && n.expiryTime && n.expiryTime <= time))
      .map((n) => n._id);

    if (toTrashIds.length) {
      await News.updateMany({ _id: { $in: toTrashIds } }, { $set: { status: "Trash" } });
    }
  } catch {
    // non-blocking lifecycle sync
  }
};

const getUploadedFile = (req, field) => {
  if (req.files && Array.isArray(req.files[field]) && req.files[field][0]) {
    return req.files[field][0];
  }
  if (field === "image" && req.file) {
    return req.file;
  }
  return null;
};

const buildGalleryUrls = async (existingRaw, files, req) => {
  const existing = parseStringList(existingRaw);
  const uploaded = await Promise.all(
    (files || []).map(async (file) => (await processImage(file, "news", req)).url)
  );
  return [...existing, ...uploaded];
};

const getNews = async (req, res) => {
  try {
    await syncNewsLifecycle();
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    } else {
      filter.status = { $nin: ["Trash", "Archived"] };
    }
    if (req.query.featured === "true") filter.featured = true;
    if (req.query.hotNews === "true") filter.hotNews = true;
    if (req.query.category) {
      filter.category = { $regex: new RegExp(`^${escapeRegex(req.query.category.trim())}$`, "i") };
    }
    const items = await News.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch news", error: error.message });
  }
};

const getNewsById = async (req, res) => {
  try {
    await syncNewsLifecycle();
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid news ID" });
    }
    const existing = await News.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "News not found" });
    }
    if (req.query.track === "1" && existing.status !== "Published") {
      return res.status(404).json({ message: "News is not published" });
    }
    const item =
      req.query.track === "1"
        ? await News.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
        : existing;
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch news", error: error.message });
  }
};

const createNews = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const content = req.body.content || "";
    const category = (req.body.category || "").trim();

    if (!title) return res.status(400).json({ message: "News title is required" });
    if (!content.trim()) return res.status(400).json({ message: "News content is required" });
    if (!category) return res.status(400).json({ message: "Category is required" });

    let imageUrl = req.body.existingImage || req.body.image || "";
    const coverFile = getUploadedFile(req, "image");
    if (coverFile) {
      const processed = await processImage(coverFile, "news", req);
      imageUrl = processed.url;
    }

    const galleryFiles = (req.files && Array.isArray(req.files.gallery)) ? req.files.gallery : [];
    const galleryUrls = await buildGalleryUrls(req.body.existingGallery, galleryFiles, req);

    let authorImageUrl = req.body.authorImage || "";
    const authorFile = getUploadedFile(req, "authorImage");
    if (authorFile) {
      const processed = await processImage(authorFile, "news/authors", req);
      authorImageUrl = processed.url;
    }

    const item = await News.create({
      title,
      image: imageUrl,
      gallery: galleryUrls,
      content,
      category,
      author: (req.body.author || "Admin").trim() || "Admin",
      authorImage: authorImageUrl,
      authorDesignation: (req.body.authorDesignation || "").trim(),
      tags: parseTags(req.body.tags),
      videos: parseVideos(req.body.videos),
      status: req.body.status || "Published",
      featured: req.body.featured === true || req.body.featured === "true",
      hotNews: req.body.hotNews === true || req.body.hotNews === "true",
      publishDate: req.body.publishDate !== undefined ? req.body.publishDate : new Date().toLocaleDateString("en-CA"),
      publishTime: req.body.publishTime !== undefined ? req.body.publishTime : "12:00",
      expiryDate: req.body.expiryDate || "",
      expiryTime: req.body.expiryTime || "",
      metaTitle: (req.body.metaTitle || "").trim(),
      metaDescription: (req.body.metaDescription || "").trim(),
      views: Number(req.body.views) || 0,
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Failed to create news", error: error.message });
  }
};

const updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid news ID" });
    }

    const item = await News.findById(id);
    if (!item) {
      return res.status(404).json({ message: "News not found" });
    }

    const previousMedia = [item.image, ...(item.gallery || [])].filter(Boolean);

    if (req.body.title !== undefined) {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "News title is required" });
      item.title = title;
    }
    if (req.body.content !== undefined) item.content = req.body.content;
    if (req.body.category !== undefined) {
      const category = req.body.category.trim();
      if (!category) return res.status(400).json({ message: "Category is required" });
      item.category = category;
    }
    if (req.body.author !== undefined) item.author = req.body.author.trim() || "Admin";
    if (req.body.authorDesignation !== undefined) {
      item.authorDesignation = String(req.body.authorDesignation || "").trim();
    }
    if (req.body.tags !== undefined) item.tags = parseTags(req.body.tags);
    if (req.body.videos !== undefined) item.videos = parseVideos(req.body.videos);
    if (req.body.status !== undefined) item.status = req.body.status;
    if (req.body.featured !== undefined) {
      item.featured = req.body.featured === true || req.body.featured === "true";
    }
    if (req.body.hotNews !== undefined) {
      item.hotNews = req.body.hotNews === true || req.body.hotNews === "true";
    }
    if (req.body.publishDate !== undefined) item.publishDate = req.body.publishDate;
    if (req.body.publishTime !== undefined) item.publishTime = req.body.publishTime;
    if (req.body.expiryDate !== undefined) item.expiryDate = req.body.expiryDate;
    if (req.body.expiryTime !== undefined) item.expiryTime = req.body.expiryTime;
    if (req.body.metaTitle !== undefined) item.metaTitle = req.body.metaTitle.trim();
    if (req.body.metaDescription !== undefined) item.metaDescription = req.body.metaDescription.trim();

    const coverFile = getUploadedFile(req, "image");
    if (coverFile) {
      const processed = await processImage(coverFile, "news", req);
      item.image = processed.url;
    } else if (req.body.existingImage !== undefined) {
      item.image = req.body.existingImage;
    } else if (req.body.image !== undefined) {
      item.image = req.body.image;
    }

    const galleryFiles = (req.files && Array.isArray(req.files.gallery)) ? req.files.gallery : [];
    if (req.body.existingGallery !== undefined || galleryFiles.length > 0) {
      item.gallery = await buildGalleryUrls(req.body.existingGallery, galleryFiles, req);
    }

    const retainedMedia = new Set([item.image, ...(item.gallery || [])].filter(Boolean));
    previousMedia.forEach((oldUrl) => {
      if (!retainedMedia.has(oldUrl)) removeUploadedFile(oldUrl);
    });

    const authorFile = getUploadedFile(req, "authorImage");
    if (authorFile) {
      const processed = await processImage(authorFile, "news/authors", req);
      removeUploadedFile(item.authorImage);
      item.authorImage = processed.url;
    } else if (req.body.authorImage !== undefined) {
      if (!req.body.authorImage || req.body.authorImage !== item.authorImage) {
        removeUploadedFile(item.authorImage);
      }
      item.authorImage = req.body.authorImage;
    }

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update news", error: error.message });
  }
};

const toggleNewsStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid news ID" });
    }

    const item = await News.findById(id);
    if (!item) {
      return res.status(404).json({ message: "News not found" });
    }

    const requested = req.body?.status;
    const nextStatus =
      requested && ["Published", "Draft", "Scheduled", "Archived", "Trash"].includes(requested)
        ? requested
        : item.status === "Published"
          ? "Draft"
          : "Published";

    item.status = nextStatus;
    const stamp = new Date().toISOString().slice(0, 16);
    if (nextStatus === "Archived") {
      item.archivedAt = stamp;
      item.deletedAt = "";
      item.reason = req.body?.reason || "Archived by admin";
    } else if (nextStatus === "Trash") {
      item.deletedAt = stamp;
      item.reason = req.body?.reason || "Moved to trash";
    } else {
      item.archivedAt = "";
      item.deletedAt = "";
      item.reason = "";
    }

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle news status", error: error.message });
  }
};

const toggleHotNews = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid news ID" });
    }

    const item = await News.findById(id);
    if (!item) {
      return res.status(404).json({ message: "News not found" });
    }

    if (req.body?.hotNews !== undefined) {
      item.hotNews = req.body.hotNews === true || req.body.hotNews === "true";
    } else {
      item.hotNews = !item.hotNews;
    }

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle hot news", error: error.message });
  }
};

const deleteNews = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid news ID" });
    }

    const deleted = await News.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "News not found" });
    }
    removeUploadedFile(deleted.image);
    (deleted.gallery || []).forEach(removeUploadedFile);
    removeUploadedFile(deleted.authorImage);

    res.json({ message: "News deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete news", error: error.message });
  }
};

module.exports = {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  toggleNewsStatus,
  toggleHotNews,
  deleteNews,
};
