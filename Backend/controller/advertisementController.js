const mongoose = require("mongoose");
const Advertisement = require("../model/advertisementModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const getAdvertisements = async (req, res) => {
  try {
    const ads = await Advertisement.find().sort({ createdAt: -1 });
    res.json(ads);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch advertisements", error: error.message });
  }
};

const getAdvertisementById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid advertisement ID" });
    }
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: "Advertisement not found" });
    }
    res.json(ad);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch advertisement", error: error.message });
  }
};

const createAdvertisement = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const link = (req.body.link || "").trim();
    const startDate = req.body.startDate || req.body.start || "";
    const endDate = req.body.endDate || req.body.end || "";

    if (!title) return res.status(400).json({ message: "Title is required" });
    if (!link) return res.status(400).json({ message: "Link is required" });
    if (!startDate || !endDate) return res.status(400).json({ message: "Start and end dates are required" });

    let imageUrl = req.body.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "advertisements", req);
      imageUrl = processed.url;
    }

    const ad = await Advertisement.create({
      title,
      placement: req.body.placement || "Home Page",
      link,
      image: imageUrl,
      startDate,
      endDate,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
      views: Number(req.body.views) || 0,
    });

    res.status(201).json(ad);
  } catch (error) {
    res.status(500).json({ message: "Failed to create advertisement", error: error.message });
  }
};

const updateAdvertisement = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid advertisement ID" });
    }

    const ad = await Advertisement.findById(id);
    if (!ad) {
      return res.status(404).json({ message: "Advertisement not found" });
    }

    if (req.body.title !== undefined) {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "Title is required" });
      ad.title = title;
    }
    if (req.body.placement !== undefined) ad.placement = req.body.placement;
    if (req.body.link !== undefined) {
      const link = req.body.link.trim();
      if (!link) return res.status(400).json({ message: "Link is required" });
      ad.link = link;
    }
    if (req.body.startDate !== undefined || req.body.start !== undefined) {
      ad.startDate = req.body.startDate || req.body.start;
    }
    if (req.body.endDate !== undefined || req.body.end !== undefined) {
      ad.endDate = req.body.endDate || req.body.end;
    }
    if (req.body.status !== undefined) {
      ad.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }
    if (req.body.views !== undefined) ad.views = Number(req.body.views) || 0;

    if (req.file) {
      const processed = await processImage(req.file, "advertisements", req);
      removeUploadedFile(ad.image);
      ad.image = processed.url;
    } else if (req.body.image !== undefined) {
      if (!req.body.image) removeUploadedFile(ad.image);
      ad.image = req.body.image;
    }

    const updated = await ad.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update advertisement", error: error.message });
  }
};

const toggleAdvertisementStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid advertisement ID" });
    }

    const ad = await Advertisement.findById(id);
    if (!ad) {
      return res.status(404).json({ message: "Advertisement not found" });
    }

    const requested = req.body?.status;
    ad.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : ad.status === "Active"
          ? "Inactive"
          : "Active";

    const updated = await ad.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle advertisement status", error: error.message });
  }
};

const deleteAdvertisement = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid advertisement ID" });
    }

    const deleted = await Advertisement.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Advertisement not found" });
    }
    removeUploadedFile(deleted.image);

    res.json({ message: "Advertisement deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete advertisement", error: error.message });
  }
};

module.exports = {
  getAdvertisements,
  getAdvertisementById,
  createAdvertisement,
  updateAdvertisement,
  toggleAdvertisementStatus,
  deleteAdvertisement,
};
