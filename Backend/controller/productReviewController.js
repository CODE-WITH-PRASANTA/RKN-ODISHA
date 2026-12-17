const mongoose = require("mongoose");
const ProductReview = require("../model/productReviewModel");
const Product = require("../model/productModel");

const slugifyTitle = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const resolveProduct = async (idOrSlug) => {
  const key = String(idOrSlug || "").trim();
  if (!key) return null;
  if (mongoose.Types.ObjectId.isValid(key)) {
    const byId = await Product.findById(key);
    if (byId) return byId;
  }
  const targetSlug = slugifyTitle(decodeURIComponent(key));
  const all = await Product.find({});
  return all.find((p) => slugifyTitle(p.title) === targetSlug) || null;
};

const syncProductRating = async (productId) => {
  try {
    if (!productId) return;
    const published = await ProductReview.find({ productId, status: "Published" }).select("rating").lean();
    const reviewCount = published.length;
    const rating = reviewCount
      ? Number((published.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewCount).toFixed(1))
      : 0;
    await Product.findByIdAndUpdate(productId, { rating, reviewCount });
  } catch {
    // non-blocking rating sync
  }
};

const getPublishedReviewsByProduct = async (req, res) => {
  try {
    const product = await resolveProduct(req.params.idOrSlug);
    if (!product) {
      return res.status(200).json({ success: true, data: [] });
    }
    const reviews = await ProductReview.find({
      productId: product._id,
      status: "Published",
    }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createProductReview = async (req, res) => {
  try {
    const { productId, productSlug, name, email, rating, title, comment } = req.body || {};

    const product = await resolveProduct(productId || productSlug);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: "Your name is required" });
    }
    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }
    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ success: false, message: "Review comment is required" });
    }

    const review = await ProductReview.create({
      productId: product._id,
      productTitle: product.title,
      productSlug: slugifyTitle(product.title),
      name: String(name).trim(),
      email: email ? String(email).trim().toLowerCase() : "",
      rating: Math.round(numericRating),
      title: title ? String(title).trim() : "",
      comment: String(comment).trim(),
      status: "Draft",
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted! It will appear once published by admin.",
      data: review,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllProductReviews = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status === "Draft" || status === "Published") {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim(), "i");
      filter.$or = [
        { productTitle: rx },
        { name: rx },
        { title: rx },
        { comment: rx },
      ];
    }

    const reviews = await ProductReview.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const toggleProductReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid review ID" });
    }

    const review = await ProductReview.findById(id);
    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    const requested = req.body?.status;
    review.status =
      requested === "Draft" || requested === "Published"
        ? requested
        : review.status === "Published"
          ? "Draft"
          : "Published";

    await review.save();
    await syncProductRating(review.productId);

    return res.status(200).json({
      success: true,
      message: `Review ${review.status === "Published" ? "published" : "moved to draft"}`,
      data: review,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteProductReview = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid review ID" });
    }

    const deleted = await ProductReview.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }
    await syncProductRating(deleted.productId);

    return res.status(200).json({
      success: true,
      message: "Review deleted",
      data: deleted,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPublishedReviewsByProduct,
  createProductReview,
  getAllProductReviews,
  toggleProductReviewStatus,
  deleteProductReview,
};
