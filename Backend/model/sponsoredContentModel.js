const mongoose = require("mongoose");

const sponsoredContentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Content title is required"],
      trim: true,
    },
    sponsor: {
      type: String,
      required: [true, "Sponsor name is required"],
      trim: true,
    },
    placement: {
      type: String,
      enum: ["Home Page", "Sidebar", "Gallery", "Footer", "Others"],
      default: "Sidebar",
    },
    link: {
      type: String,
      required: [true, "Content link is required"],
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    start: {
      type: String,
      required: [true, "Start date is required"],
    },
    end: {
      type: String,
      required: [true, "End date is required"],
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

sponsoredContentSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

module.exports = mongoose.model("SponsoredContent", sponsoredContentSchema);
