const mongoose = require("mongoose");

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
    tags: {
      type: [String],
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
