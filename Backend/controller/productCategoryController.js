const mongoose = require("mongoose");
const ProductCategory = require("../model/productCategoryModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const slugify = (text = "") =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

const getProductCategories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status === "Active" || req.query.status === "Inactive") {
      filter.status = req.query.status;
    }
    const categories = await ProductCategory.find(filter).sort({ createdAt: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch product categories", error: error.message });
  }
};

const getProductCategoryById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid product category ID" });
    }
    const category = await ProductCategory.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Product category not found" });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch product category", error: error.message });
  }
};

const createProductCategory = async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const slug = slugify(req.body.slug || name);

    if (!name || !slug) {
      return res.status(400).json({ message: "Category name and slug are required" });
    }

    const existing = await ProductCategory.findOne({ slug });
    if (existing) {
      return res.status(409).json({ message: "This slug already exists" });
    }

    let imageUrl = req.body.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "product-categories", req);
      imageUrl = processed.url;
    }

    const category = await ProductCategory.create({
      name,
      slug,
      description: req.body.description || "",
      image: imageUrl,
      total: Number(req.body.total) || 0,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Failed to create product category", error: error.message });
  }
};

const updateProductCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product category ID" });
    }

    const category = await ProductCategory.findById(id);
    if (!category) {
      return res.status(404).json({ message: "Product category not found" });
    }

    const name = req.body.name !== undefined ? req.body.name.trim() : category.name;
    const slug = req.body.slug !== undefined ? slugify(req.body.slug || name) : category.slug;

    if (!name || !slug) {
      return res.status(400).json({ message: "Category name and slug are required" });
    }

    const duplicate = await ProductCategory.findOne({ slug, _id: { $ne: id } });
    if (duplicate) {
      return res.status(409).json({ message: "This slug already exists" });
    }

    category.name = name;
    category.slug = slug;
    if (req.body.description !== undefined) category.description = req.body.description;
    if (req.file) {
      const processed = await processImage(req.file, "product-categories", req);
      removeUploadedFile(category.image);
      category.image = processed.url;
    } else if (req.body.image !== undefined) {
      if (!req.body.image) removeUploadedFile(category.image);
      category.image = req.body.image;
    }
    if (req.body.total !== undefined) category.total = Number(req.body.total) || 0;
    if (req.body.status !== undefined) {
      category.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }

    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update product category", error: error.message });
  }
};

const toggleProductCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product category ID" });
    }

    const category = await ProductCategory.findById(id);
    if (!category) {
      return res.status(404).json({ message: "Product category not found" });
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
    res.status(500).json({ message: "Failed to toggle product category status", error: error.message });
  }
};

const deleteProductCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product category ID" });
    }

    const deleted = await ProductCategory.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Product category not found" });
    }
    removeUploadedFile(deleted.image);

    res.json({ message: "Product category deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete product category", error: error.message });
  }
};

module.exports = {
  getProductCategories,
  getProductCategoryById,
  createProductCategory,
  updateProductCategory,
  toggleProductCategoryStatus,
  deleteProductCategory,
};
