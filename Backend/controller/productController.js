const mongoose = require("mongoose");
const Product = require("../model/productModel");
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

const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products", error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch product", error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const category = (req.body.category || "").trim();
    const price = Number(req.body.price);
    const discount = Number(req.body.discount || 0);
    const description = req.body.description || "";

    if (!title) return res.status(400).json({ message: "Product title is required" });
    if (!category) return res.status(400).json({ message: "Category is required" });
    if (!(price > 0)) return res.status(400).json({ message: "Price must be greater than 0" });
    if (!description.trim()) return res.status(400).json({ message: "Product description is required" });

    let imageUrl = req.body.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "products", req);
      imageUrl = processed.url;
    }

    const product = await Product.create({
      title,
      category,
      price,
      discount: Math.min(100, Math.max(0, discount)),
      description,
      specs: req.body.specs || "",
      tags: parseTags(req.body.tags),
      image: imageUrl,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
      date: req.body.date || new Date().toISOString(),
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: "Failed to create product", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (req.body.title !== undefined) {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "Product title is required" });
      product.title = title;
    }
    if (req.body.category !== undefined) {
      const category = req.body.category.trim();
      if (!category) return res.status(400).json({ message: "Category is required" });
      product.category = category;
    }
    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (!(price > 0)) return res.status(400).json({ message: "Price must be greater than 0" });
      product.price = price;
    }
    if (req.body.discount !== undefined) {
      product.discount = Math.min(100, Math.max(0, Number(req.body.discount) || 0));
    }
    if (req.body.description !== undefined) product.description = req.body.description;
    if (req.body.specs !== undefined) product.specs = req.body.specs;
    if (req.body.tags !== undefined) product.tags = parseTags(req.body.tags);
    if (req.body.date !== undefined) product.date = req.body.date;
    if (req.body.status !== undefined) {
      product.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }

    if (req.file) {
      const processed = await processImage(req.file, "products", req);
      removeUploadedFile(product.image);
      product.image = processed.url;
    } else if (req.body.image !== undefined) {
      if (!req.body.image) removeUploadedFile(product.image);
      product.image = req.body.image;
    }

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update product", error: error.message });
  }
};

const toggleProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const requested = req.body?.status;
    product.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : product.status === "Active"
          ? "Inactive"
          : "Active";

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle product status", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    removeUploadedFile(deleted.image);

    res.json({ message: "Product deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete product", error: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
};
