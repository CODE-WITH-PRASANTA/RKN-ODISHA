const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
require("dotenv").config();

const categoryRoute = require("./route/categoryRoute");
const breakingNewsRoute = require("./route/breakingNewsRoute");
const mediaRoute = require("./route/mediaRoute");
const authorRoute = require("./route/authorRoute");
const productCategoryRoute = require("./route/productCategoryRoute");
const productRoute = require("./route/productRoute");
const advertisementRoute = require("./route/advertisementRoute");
const sponsoredContentRoute = require("./route/sponsoredContentRoute");
const youtubeVideoRoute = require("./route/youtubeVideoRoute");
const newsRoute = require("./route/newsRoute");
const newsCommentRoute = require("./route/newsCommentRoute");
const galleryRoute = require("./route/galleryRoute");
const enquiryRoute = require("./route/enquiryRoute");
const seoRoute = require("./route/seoRoute");
const pageRoute = require("./route/pageRoute");
const analyticsRoute = require("./route/analyticsRoute");
const authRoute = require("./route/authRoute");
const productReviewRoute = require("./route/productReviewRoute");
const cartRoute = require("./route/cartRoute");
const orderRoute = require("./route/orderRoute");
const { UPLOADS_ROOT, getR2Object } = require("./middleware/upload");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/rkn_odisha";

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "50mb" }));
app.use("/uploads", express.static(UPLOADS_ROOT));
app.get(/^\/uploads\/(.+)$/, async (req, res, next) => {
  try {
    const relKey = decodeURIComponent(req.params[0] || "").replace(/^\/+/, "");
    const obj = await getR2Object(`uploads/${relKey}`);
    if (!obj || !obj.Body) {
      return res.status(404).json({ message: "File not found" });
    }
    if (obj.ContentType) res.setHeader("Content-Type", obj.ContentType);
    if (obj.CacheControl) {
      res.setHeader("Cache-Control", obj.CacheControl);
    } else {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
    if (typeof obj.Body.pipe === "function") {
      return obj.Body.pipe(res);
    }
    const bytes = await obj.Body.transformToByteArray();
    return res.send(Buffer.from(bytes));
  } catch (err) {
    return next(err);
  }
});

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Backend server is running" });
});

app.use("/api/categories", categoryRoute);
app.use("/api/breaking-news", breakingNewsRoute);
app.use("/api/media", mediaRoute);
app.use("/api/authors", authorRoute);
app.use("/api/product-categories", productCategoryRoute);
app.use("/api/products", productRoute);
app.use("/api/advertisements", advertisementRoute);
app.use("/api/sponsored", sponsoredContentRoute);
app.use("/api/youtube-videos", youtubeVideoRoute);
app.use("/api/news", newsRoute);
app.use("/api/news-comments", newsCommentRoute);
app.use("/api/gallery", galleryRoute);
app.use("/api/enquiries", enquiryRoute);
app.use("/api/seo", seoRoute);
app.use("/api/pages", pageRoute);
app.use("/api/analytics", analyticsRoute);
app.use("/api/auth", authRoute);
app.use("/api/product-reviews", productReviewRoute);
app.use("/api/cart", cartRoute);
app.use("/api/orders", orderRoute);

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message || "Request error" });
  }
  next();
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });
