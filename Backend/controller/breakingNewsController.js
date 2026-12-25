const mongoose = require("mongoose");
const BreakingNews = require("../model/breakingNewsModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const getBreakingNews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status === "Active" || req.query.status === "Inactive") {
      filter.status = req.query.status;
    }
    const items = await BreakingNews.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch breaking news", error: error.message });
  }
};

const getBreakingNewsById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid breaking news ID" });
    }
    const item = await BreakingNews.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Breaking news not found" });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch breaking news", error: error.message });
  }
};

const createBreakingNews = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const category = (req.body.category || "").trim();
    const description = (req.body.description || "").trim();

    if (!title) return res.status(400).json({ message: "News title is required" });
    if (!category) return res.status(400).json({ message: "Category is required" });
    if (!description) return res.status(400).json({ message: "Short description is required" });

    const now = new Date();
    const localDate = `${now.toLocaleDateString("en-CA")}T${now.toTimeString().slice(0, 5)}`;

    let imageUrl = req.body.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "breaking-news", req);
      imageUrl = processed.url;
    }

    const item = await BreakingNews.create({
      title,
      url: (req.body.url || req.body.link || "").trim(),
      category,
      description,
      image: imageUrl,
      author: (req.body.author || "Admin").trim(),
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
      date: req.body.date || localDate,
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Failed to create breaking news", error: error.message });
  }
};

const updateBreakingNews = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid breaking news ID" });
    }

    const item = await BreakingNews.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Breaking news not found" });
    }

    if (req.body.title !== undefined) {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "News title is required" });
      item.title = title;
    }
    if (req.body.url !== undefined || req.body.link !== undefined) {
      item.url = (req.body.url ?? req.body.link ?? "").trim();
    }
    if (req.body.category !== undefined) {
      const category = req.body.category.trim();
      if (!category) return res.status(400).json({ message: "Category is required" });
      item.category = category;
    }
    if (req.body.description !== undefined) {
      const description = req.body.description.trim();
      if (!description) return res.status(400).json({ message: "Short description is required" });
      item.description = description;
    }
    if (req.file) {
      const processed = await processImage(req.file, "breaking-news", req);
      removeUploadedFile(item.image);
      item.image = processed.url;
    } else if (req.body.image !== undefined) {
      if (!req.body.image) removeUploadedFile(item.image);
      item.image = req.body.image;
    }
    if (req.body.author !== undefined) item.author = req.body.author.trim() || "Admin";
    if (req.body.date !== undefined) item.date = req.body.date;
    if (req.body.status !== undefined) {
      item.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update breaking news", error: error.message });
  }
};

const toggleBreakingNewsStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid breaking news ID" });
    }

    const item = await BreakingNews.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Breaking news not found" });
    }

    const requested = req.body?.status;
    item.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : item.status === "Active"
          ? "Inactive"
          : "Active";

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle status", error: error.message });
  }
};

const deleteBreakingNews = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid breaking news ID" });
    }

    const deleted = await BreakingNews.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Breaking news not found" });
    }
    removeUploadedFile(deleted.image);

    res.json({ message: "Breaking news deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete breaking news", error: error.message });
  }
};

module.exports = {
  getBreakingNews,
  getBreakingNewsById,
  createBreakingNews,
  updateBreakingNews,
  toggleBreakingNewsStatus,
  deleteBreakingNews,
};
