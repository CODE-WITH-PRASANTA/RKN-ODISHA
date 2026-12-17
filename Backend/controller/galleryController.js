const mongoose = require("mongoose");
const Gallery = require("../model/galleryModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const getGalleryItems = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const filter = {};
    if (status === "Active" || status === "Inactive") {
      filter.status = status;
    }
    if (category && String(category).trim() && String(category).toLowerCase() !== "all") {
      filter.category = String(category).trim().toLowerCase();
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim(), "i");
      filter.$or = [{ title: rx }, { description: rx }];
    }
    const items = await Gallery.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createGalleryItem = async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    const description = String(req.body?.description || "").trim();
    const category = String(req.body?.category || "others").trim().toLowerCase() || "others";
    const status = req.body?.status === "Inactive" ? "Inactive" : "Active";

    let imageUrl = String(req.body?.image || "").trim();
    if (req.file) {
      const processed = await processImage(req.file, "gallery", req);
      imageUrl = processed.url;
    }

    if (!title) {
      return res.status(400).json({ success: false, message: "Gallery title is required" });
    }
    if (!imageUrl) {
      return res.status(400).json({ success: false, message: "Gallery image is required" });
    }

    const created = await Gallery.create({
      title,
      description,
      category,
      image: imageUrl,
      status,
    });

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateGalleryItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid gallery ID" });
    }
    const existing = await Gallery.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Gallery item not found" });
    }

    if (req.body?.title !== undefined && String(req.body.title).trim()) {
      existing.title = String(req.body.title).trim();
    }
    if (req.body?.description !== undefined) {
      existing.description = String(req.body.description || "").trim();
    }
    if (req.body?.category !== undefined && String(req.body.category).trim()) {
      existing.category = String(req.body.category).trim().toLowerCase();
    }
    if (req.body?.status === "Active" || req.body?.status === "Inactive") {
      existing.status = req.body.status;
    }

    if (req.file) {
      const oldImage = existing.image;
      const processed = await processImage(req.file, "gallery", req);
      existing.image = processed.url;
      if (oldImage) removeUploadedFile(oldImage);
    } else if (req.body?.image && String(req.body.image).trim()) {
      existing.image = String(req.body.image).trim();
    }

    await existing.save();
    return res.status(200).json({ success: true, data: existing });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteGalleryItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid gallery ID" });
    }
    const deleted = await Gallery.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Gallery item not found" });
    }
    if (deleted.image) removeUploadedFile(deleted.image);
    return res.status(200).json({ success: true, message: "Gallery item deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getGalleryItems,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
};
