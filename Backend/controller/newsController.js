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

const getNews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    } else {
      filter.status = { $nin: ["Trash", "Archived"] };
    }
    if (req.query.featured === "true") filter.featured = true;
    const items = await News.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch news", error: error.message });
  }
};

const getNewsById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid news ID" });
    }
    const item = await News.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "News not found" });
    }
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

    let imageUrl = req.body.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "news", req);
      imageUrl = processed.url;
    }

    const item = await News.create({
      title,
      image: imageUrl,
      content,
      category,
      author: (req.body.author || "Admin").trim(),
      tags: parseTags(req.body.tags),
      status: req.body.status || "Published",
      featured: req.body.featured === true || req.body.featured === "true",
      publishDate: req.body.publishDate || new Date().toLocaleDateString("en-CA"),
      publishTime: req.body.publishTime || "12:00",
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

    if (req.body.title !== undefined) {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "News title is required" });
      item.title = title;
    }
    if (req.body.content !== undefined) item.content = req.body.content;
    if (req.body.category !== undefined) item.category = req.body.category.trim();
    if (req.body.author !== undefined) item.author = req.body.author.trim() || "Admin";
    if (req.body.tags !== undefined) item.tags = parseTags(req.body.tags);
    if (req.body.status !== undefined) item.status = req.body.status;
    if (req.body.featured !== undefined) {
      item.featured = req.body.featured === true || req.body.featured === "true";
    }
    if (req.body.publishDate !== undefined) item.publishDate = req.body.publishDate;
    if (req.body.publishTime !== undefined) item.publishTime = req.body.publishTime;
    if (req.body.expiryDate !== undefined) item.expiryDate = req.body.expiryDate;
    if (req.body.expiryTime !== undefined) item.expiryTime = req.body.expiryTime;
    if (req.body.metaTitle !== undefined) item.metaTitle = req.body.metaTitle.trim();
    if (req.body.metaDescription !== undefined) item.metaDescription = req.body.metaDescription.trim();

    if (req.file) {
      const processed = await processImage(req.file, "news", req);
      removeUploadedFile(item.image);
      item.image = processed.url;
    } else if (req.body.image !== undefined) {
      if (!req.body.image) removeUploadedFile(item.image);
      item.image = req.body.image;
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
  deleteNews,
};
