const mongoose = require("mongoose");
const SponsoredContent = require("../model/sponsoredContentModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const getSponsoredContent = async (req, res) => {
  try {
    const items = await SponsoredContent.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sponsored content", error: error.message });
  }
};

const getSponsoredContentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid sponsored content ID" });
    }
    const item = await SponsoredContent.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Sponsored content not found" });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sponsored content", error: error.message });
  }
};

const createSponsoredContent = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const sponsor = (req.body.sponsor || "").trim();
    const link = (req.body.link || "").trim();
    const start = req.body.start || req.body.startDate || "";
    const end = req.body.end || req.body.endDate || "";

    if (!title) return res.status(400).json({ message: "Title is required" });
    if (!sponsor) return res.status(400).json({ message: "Sponsor name is required" });
    if (!link) return res.status(400).json({ message: "Link is required" });
    if (!start || !end) return res.status(400).json({ message: "Start and end dates are required" });

    let imageUrl = req.body.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "sponsored", req);
      imageUrl = processed.url;
    }

    const item = await SponsoredContent.create({
      title,
      sponsor,
      placement: req.body.placement || "Sidebar",
      link,
      image: imageUrl,
      start,
      end,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
      views: Number(req.body.views) || 0,
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Failed to create sponsored content", error: error.message });
  }
};

const updateSponsoredContent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid sponsored content ID" });
    }

    const item = await SponsoredContent.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Sponsored content not found" });
    }

    if (req.body.title !== undefined) {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "Title is required" });
      item.title = title;
    }
    if (req.body.sponsor !== undefined) {
      const sponsor = req.body.sponsor.trim();
      if (!sponsor) return res.status(400).json({ message: "Sponsor name is required" });
      item.sponsor = sponsor;
    }
    if (req.body.placement !== undefined) item.placement = req.body.placement;
    if (req.body.link !== undefined) {
      const link = req.body.link.trim();
      if (!link) return res.status(400).json({ message: "Link is required" });
      item.link = link;
    }
    if (req.body.start !== undefined || req.body.startDate !== undefined) {
      item.start = req.body.start || req.body.startDate;
    }
    if (req.body.end !== undefined || req.body.endDate !== undefined) {
      item.end = req.body.end || req.body.endDate;
    }
    if (req.body.status !== undefined) {
      item.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }
    if (req.body.views !== undefined) item.views = Number(req.body.views) || 0;

    if (req.file) {
      const processed = await processImage(req.file, "sponsored", req);
      removeUploadedFile(item.image);
      item.image = processed.url;
    } else if (req.body.image !== undefined) {
      if (!req.body.image) removeUploadedFile(item.image);
      item.image = req.body.image;
    }

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update sponsored content", error: error.message });
  }
};

const toggleSponsoredContentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid sponsored content ID" });
    }

    const item = await SponsoredContent.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Sponsored content not found" });
    }

    const requested = req.body?.status;
    item.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : item.status === "Active"
          ? "Inactive"
          : "Active";

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle sponsored content status", error: error.message });
  }
};

const deleteSponsoredContent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid sponsored content ID" });
    }

    const deleted = await SponsoredContent.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Sponsored content not found" });
    }
    removeUploadedFile(deleted.image);

    res.json({ message: "Sponsored content deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete sponsored content", error: error.message });
  }
};

module.exports = {
  getSponsoredContent,
  getSponsoredContentById,
  createSponsoredContent,
  updateSponsoredContent,
  toggleSponsoredContentStatus,
  deleteSponsoredContent,
};
