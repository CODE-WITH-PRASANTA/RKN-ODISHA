const mongoose = require("mongoose");
const Media = require("../model/mediaModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const getMedia = async (req, res) => {
  try {
    const items = await Media.find().sort({ date: -1, createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch media", error: error.message });
  }
};

const createMedia = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    if (req.files && req.files.length) {
      const category = (req.body.category || "").trim();
      if (!category) {
        return res.status(400).json({ message: "Category is required" });
      }
      const description = (req.body.description || "").trim();
      const date = req.body.date || today;

      const docs = await Promise.all(
        req.files.map(async (file) => {
          const processed = await processImage(file, "media", req);
          return {
            name: (file.originalname || "Untitled Media").replace(/\.[^.]+$/, "").trim() || "Untitled Media",
            category,
            sizeKB: processed.sizeKB,
            src: processed.url,
            date,
            description,
          };
        })
      );

      const created = await Media.insertMany(docs);
      return res.status(201).json(created);
    }

    const payload = Array.isArray(req.body.items) ? req.body.items : [req.body];
    if (!payload.length) {
      return res.status(400).json({ message: "No media items provided" });
    }

    const docs = payload.map((item) => ({
      name: (item.name || "").trim() || "Untitled Media",
      category: (item.category || "").trim(),
      sizeKB: Number(item.sizeKB) || 0,
      src: item.src || "",
      date: item.date || today,
      description: (item.description || "").trim(),
    }));

    for (const doc of docs) {
      if (!doc.category) {
        return res.status(400).json({ message: "Category is required" });
      }
      if (!doc.src) {
        return res.status(400).json({ message: "Media source is required" });
      }
    }

    const created = await Media.insertMany(docs);
    res.status(201).json(Array.isArray(req.body.items) ? created : created[0]);
  } catch (error) {
    res.status(500).json({ message: "Failed to save media", error: error.message });
  }
};

const updateMedia = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid media ID" });
    }

    const item = await Media.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Media not found" });
    }

    if (req.body.name !== undefined) {
      const name = req.body.name.trim();
      if (name) item.name = name;
    }
    if (req.body.category !== undefined) {
      const category = req.body.category.trim();
      if (!category) return res.status(400).json({ message: "Category is required" });
      item.category = category;
    }
    if (req.body.description !== undefined) {
      item.description = req.body.description.trim();
    }
    if (req.file) {
      const processed = await processImage(req.file, "media", req);
      removeUploadedFile(item.src);
      item.src = processed.url;
      item.sizeKB = processed.sizeKB;
    }

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update media", error: error.message });
  }
};

const deleteMedia = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid media ID" });
    }

    const deleted = await Media.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Media not found" });
    }
    removeUploadedFile(deleted.src);

    res.json({ message: "Media deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete media", error: error.message });
  }
};

module.exports = {
  getMedia,
  createMedia,
  updateMedia,
  deleteMedia,
};
