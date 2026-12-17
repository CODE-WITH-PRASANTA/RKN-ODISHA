const mongoose = require("mongoose");

const youtubeVideoSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, "YouTube URL is required"],
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Video title is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    placement: {
      type: String,
      enum: ["Home Page", "Sidebar", "Gallery", "Others"],
      default: "Home Page",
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

youtubeVideoSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

module.exports = mongoose.model("YoutubeVideo", youtubeVideoSchema);
