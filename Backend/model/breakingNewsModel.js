const mongoose = require("mongoose");

const breakingNewsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "News title is required"],
      trim: true,
    },
    url: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Short description is required"],
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    author: {
      type: String,
      default: "Admin",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 16),
    },
  },
  { timestamps: true }
);

breakingNewsSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

module.exports = mongoose.model("BreakingNews", breakingNewsSchema);
