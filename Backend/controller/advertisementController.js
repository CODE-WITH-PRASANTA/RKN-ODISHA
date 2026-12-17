const mongoose = require("mongoose");
const Advertisement = require("../model/advertisementModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const parseExistingImages = (raw) => {
  if (Array.isArray(raw)) return raw.map((v) => String(v || "").trim()).filter(Boolean);
  if (typeof raw !== "string" || !raw.trim()) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v || "").trim()).filter(Boolean);
    } catch {
      // treat as single URL string
    }
  }
  return [trimmed];
};

const collectUploadedAdFiles = (req) => {
  const list = [];
  if (req.files && Array.isArray(req.files.images)) list.push(...req.files.images);
  if (req.files && Array.isArray(req.files.image)) list.push(...req.files.image);
  if (req.file) list.push(req.file);
  return list;
};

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
    if (!startDate || !endDate) {
      return res.status(400).json({ message: "Start and end dates are required" });
    }

    const uploadedFiles = collectUploadedAdFiles(req);
    const uploadedUrls = await Promise.all(
      uploadedFiles.map(async (f) => (await processImage(f, "advertisements", req)).url)
    );
    const existingUrls = parseExistingImages(req.body.existingImages || req.body.image);
    const images = [...existingUrls, ...uploadedUrls];

    const isLive =
      req.body.isLive !== undefined
        ? req.body.isLive === true || req.body.isLive === "true"
        : req.body.status !== "Inactive";
    const status =
      req.body.status === "Inactive" || !isLive ? "Inactive" : "Active";

    const ad = await Advertisement.create({
      title,
      placement: req.body.placement || "Home Page",
      link,
      image: images[0] || "",
      images,
      startDate,
      endDate,
      isLive,
      status,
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

    const previousImages = [ad.image, ...(ad.images || [])].filter(Boolean);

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
    if (req.body.isLive !== undefined) {
      const live = req.body.isLive === true || req.body.isLive === "true";
      ad.isLive = live;
      ad.status = live ? "Active" : "Inactive";
    }
    if (req.body.status !== undefined) {
      ad.status = req.body.status === "Inactive" ? "Inactive" : "Active";
      ad.isLive = ad.status === "Active";
    }
    if (req.body.views !== undefined) ad.views = Number(req.body.views) || 0;

    const uploadedFiles = collectUploadedAdFiles(req);
    const hasExistingField =
      req.body.existingImages !== undefined || req.body.image !== undefined;

    if (uploadedFiles.length > 0 || hasExistingField) {
      const uploadedUrls = await Promise.all(
        uploadedFiles.map(async (f) => (await processImage(f, "advertisements", req)).url)
      );
      const existingUrls = parseExistingImages(req.body.existingImages);
      const fallbackSingle =
        existingUrls.length === 0 && req.body.image ? [String(req.body.image).trim()] : [];
      const nextImages = [...existingUrls, ...fallbackSingle, ...uploadedUrls].filter(Boolean);

      ad.images = nextImages;
      ad.image = nextImages[0] || "";

      const retained = new Set(nextImages);
      previousImages.forEach((oldUrl) => {
        if (!retained.has(oldUrl)) removeUploadedFile(oldUrl);
      });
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
    ad.isLive = ad.status === "Active";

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
    const allFiles = new Set([deleted.image, ...(deleted.images || [])].filter(Boolean));
    allFiles.forEach(removeUploadedFile);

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
