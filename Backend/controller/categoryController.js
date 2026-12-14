const mongoose = require("mongoose");
const Category = require("../model/categoryModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const slugify = (text = "") =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

const getCategories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status === "Active" || req.query.status === "Inactive") {
      filter.status = req.query.status;
    }
    const categories = await Category.find(filter).sort({ createdAt: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch categories", error: error.message });
  }
};

const getCategoryById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch category", error: error.message });
  }
};

const createCategory = async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const slug = slugify(req.body.slug || name);

    if (!name || !slug) {
      return res.status(400).json({ message: "Category name and slug are required" });
    }

    const existing = await Category.findOne({ slug });
    if (existing) {
      return res.status(409).json({ message: "This slug already exists" });
    }

    let imageUrl = req.body.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "categories", req);
      imageUrl = processed.url;
    }

    const category = await Category.create({
      name,
      slug,
      description: req.body.description || "",
      image: imageUrl,
      emoji: req.body.emoji || "",
      total: Number(req.body.total) || 0,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Failed to create category", error: error.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const name = req.body.name !== undefined ? req.body.name.trim() : category.name;
    const slug = req.body.slug !== undefined ? slugify(req.body.slug || name) : category.slug;

    if (!name || !slug) {
      return res.status(400).json({ message: "Category name and slug are required" });
    }

    const duplicate = await Category.findOne({ slug, _id: { $ne: id } });
    if (duplicate) {
      return res.status(409).json({ message: "This slug already exists" });
    }

    category.name = name;
    category.slug = slug;
    if (req.body.description !== undefined) category.description = req.body.description;
    if (req.file) {
      const processed = await processImage(req.file, "categories", req);
      removeUploadedFile(category.image);
      category.image = processed.url;
    } else if (req.body.image !== undefined) {
      if (!req.body.image) removeUploadedFile(category.image);
      category.image = req.body.image;
    }
    if (req.body.emoji !== undefined) category.emoji = req.body.emoji;
    if (req.body.total !== undefined) category.total = Number(req.body.total) || 0;
    if (req.body.status !== undefined) {
      category.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }

    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update category", error: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Category not found" });
    }
    removeUploadedFile(deleted.image);

    res.json({ message: "Category deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete category", error: error.message });
  }
};

const toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const requested = req.body?.status;
    category.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : category.status === "Active"
          ? "Inactive"
          : "Active";

    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle category status", error: error.message });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
};
