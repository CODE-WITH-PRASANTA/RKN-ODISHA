const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Media name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    sizeKB: {
      type: Number,
      default: 0,
    },
    src: {
      type: String,
      required: [true, "Media source is required"],
    },
    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

mediaSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

module.exports = mongoose.model("Media", mediaSchema);
