const mongoose = require("mongoose");

const seoEntrySchema = new mongoose.Schema(
  {
    page: {
      type: String,
      required: [true, "Page name is required"],
      trim: true,
    },
    slug: {
      type: String,
      default: "",
      trim: true,
    },
    title: {
      type: String,
      required: [true, "SEO title is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    keywords: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("SeoEntry", seoEntrySchema);
