const mongoose = require("mongoose");
const Product = require("../model/productModel");
const { processImage, processDocument, removeUploadedFile } = require("../middleware/upload");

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

const slugifyTitle = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const getProductById = async (req, res) => {
  try {
    const param = String(req.params.id || "").trim();
    let product = null;
    if (mongoose.Types.ObjectId.isValid(param)) {
      product = await Product.findById(param);
    }
    if (!product) {
      const targetSlug = slugifyTitle(decodeURIComponent(param));
      const all = await Product.find({ status: { $ne: "Inactive" } });
      product = all.find((item) => slugifyTitle(item.title) === targetSlug) || null;
    }
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch product", error: error.message });
  }
};

const collectUploadedFiles = (req) => {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files?.images)) files.push(...req.files.images);
  if (Array.isArray(req.files?.image)) files.push(...req.files.image);
  return files;
};

const parseStringArray = (raw) => {
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      return [];
    }
  }
  return trimmed.split(",").map((x) => x.trim()).filter(Boolean);
};

const createProduct = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const brandName = (req.body.brandName || "").trim();
    const category = (req.body.category || "").trim();
    const price = Number(req.body.price);
    const discount = Number(req.body.discount || 0);
    const stock = Math.max(0, Number(req.body.stock) || 0);
    let returnPolicy = (req.body.returnPolicy || "").trim();
    const policyFile = req.files?.returnPolicyFile?.[0];
    if (policyFile) {
      const processedPolicy = await processDocument(policyFile, "products", req);
      returnPolicy = processedPolicy.url;
    }
    const description = req.body.description || "";

    if (!title) return res.status(400).json({ message: "Product title is required" });
    if (!category) return res.status(400).json({ message: "Category is required" });
    if (!(price > 0)) return res.status(400).json({ message: "Price must be greater than 0" });
    if (!description.trim()) return res.status(400).json({ message: "Product description is required" });

    const files = collectUploadedFiles(req);
    const uploadedUrls = [];
    for (const file of files) {
      const processed = await processImage(file, "products", req);
      uploadedUrls.push(processed.url);
    }

    const fallbackImage = typeof req.body.image === "string" ? req.body.image.trim() : "";
    const images = uploadedUrls.length ? uploadedUrls : fallbackImage ? [fallbackImage] : [];
    const imageUrl = images[0] || "";

    const product = await Product.create({
      title,
      brandName,
      category,
      price,
      discount: Math.min(100, Math.max(0, discount)),
      stock,
      returnPolicy,
      description,
      specs: req.body.specs || "",
      tags: parseTags(req.body.tags),
      image: imageUrl,
      images,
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
    if (req.body.brandName !== undefined) {
      product.brandName = String(req.body.brandName).trim();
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
    if (req.body.stock !== undefined) {
      product.stock = Math.max(0, Number(req.body.stock) || 0);
    }
    const policyFile = req.files?.returnPolicyFile?.[0];
    if (policyFile) {
      const processedPolicy = await processDocument(policyFile, "products", req);
      removeUploadedFile(product.returnPolicy);
      product.returnPolicy = processedPolicy.url;
    } else if (req.body.returnPolicy !== undefined) {
      if (!req.body.returnPolicy) removeUploadedFile(product.returnPolicy);
      product.returnPolicy = String(req.body.returnPolicy).trim();
    }
    if (req.body.description !== undefined) product.description = req.body.description;
    if (req.body.specs !== undefined) product.specs = req.body.specs;
    if (req.body.tags !== undefined) product.tags = parseTags(req.body.tags);
    if (req.body.date !== undefined) product.date = req.body.date;
    if (req.body.status !== undefined) {
      product.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }

    const files = collectUploadedFiles(req);
    const newUrls = [];
    for (const file of files) {
      const processed = await processImage(file, "products", req);
      newUrls.push(processed.url);
    }

    const existingList = req.body.existingImages !== undefined ? parseStringArray(req.body.existingImages) : null;
    if (existingList !== null) {
      const prevUrls = Array.isArray(product.images) && product.images.length
        ? product.images
        : product.image
          ? [product.image]
          : [];
      for (const oldUrl of prevUrls) {
        if (!existingList.includes(oldUrl)) removeUploadedFile(oldUrl);
      }
      product.images = [...existingList, ...newUrls];
      product.image = product.images[0] || "";
    } else if (newUrls.length) {
      const prevUrls = Array.isArray(product.images) ? product.images : [];
      for (const oldUrl of prevUrls) removeUploadedFile(oldUrl);
      if (product.image && !prevUrls.includes(product.image)) removeUploadedFile(product.image);
      product.images = newUrls;
      product.image = newUrls[0] || "";
    } else if (req.body.image !== undefined) {
      if (!req.body.image) {
        removeUploadedFile(product.image);
        product.images = [];
      }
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
    const prevUrls = Array.isArray(deleted.images) && deleted.images.length
      ? deleted.images
      : deleted.image
        ? [deleted.image]
        : [];
    for (const imgUrl of prevUrls) removeUploadedFile(imgUrl);
    removeUploadedFile(deleted.returnPolicy);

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
