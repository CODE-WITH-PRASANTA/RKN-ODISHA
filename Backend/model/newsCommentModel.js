const mongoose = require("mongoose");

const newsCommentSchema = new mongoose.Schema(
  {
    newsId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "News",
      required: true,
      index: true,
    },
    newsTitle: {
      type: String,
      default: "",
      trim: true,
    },
    newsSlug: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    articleNo: {
      type: String,
      default: "",
      trim: true,
    },
    author: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    body: {
      type: String,
      required: [true, "Comment text is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Draft",
      index: true,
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

module.exports = mongoose.model("NewsComment", newsCommentSchema);
