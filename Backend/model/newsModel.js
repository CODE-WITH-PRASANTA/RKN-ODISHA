const mongoose = require("mongoose");

const newsVideoSchema = new mongoose.Schema(
  {
    id: { type: String, default: "", trim: true },
    url: { type: String, default: "", trim: true },
    title: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
  },
  { _id: false }
);

const newsCommentSchema = new mongoose.Schema(
  {
    author: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    body: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "News title is required"],
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    gallery: {
      type: [String],
      default: [],
    },
    content: {
      type: String,
      required: [true, "News content is required"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    author: {
      type: String,
      default: "Admin",
      trim: true,
    },
    authorImage: {
      type: String,
      default: "",
    },
    authorDesignation: {
      type: String,
      default: "",
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    videos: {
      type: [newsVideoSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["Published", "Draft", "Scheduled", "Archived", "Trash"],
      default: "Published",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    hotNews: {
      type: Boolean,
      default: false,
    },
    publishDate: {
      type: String,
      default: () => new Date().toLocaleDateString("en-CA"),
    },
    publishTime: {
      type: String,
      default: "12:00",
    },
    expiryDate: {
      type: String,
      default: "",
    },
    expiryTime: {
      type: String,
      default: "",
    },
    metaTitle: {
      type: String,
      default: "",
      trim: true,
    },
    metaDescription: {
      type: String,
      default: "",
      trim: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    comments: {
      type: [newsCommentSchema],
      default: [],
    },
    archivedAt: {
      type: String,
      default: "",
    },
    deletedAt: {
      type: String,
      default: "",
    },
    reason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

newsSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

module.exports = mongoose.model("News", newsSchema);
