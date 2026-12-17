const mongoose = require("mongoose");
const SeoSettings = require("../model/seoSettingsModel");
const SeoEntry = require("../model/seoEntryModel");

const toSlug = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getSeoSettings = async (_req, res) => {
  try {
    let settings = await SeoSettings.findOne({ key: "global" });
    if (!settings) {
      settings = await SeoSettings.create({ key: "global" });
    }
    return res.status(200).json({ success: true, data: settings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateSeoSettings = async (req, res) => {
  try {
    const {
      title,
      description,
      defaultKeywords,
      metaKeywords,
      analytics,
      favicon,
      faviconName,
    } = req.body || {};

    const updateData = {};
    if (title !== undefined) updateData.title = String(title).trim();
    if (description !== undefined) updateData.description = String(description).trim();
    if (defaultKeywords !== undefined) updateData.defaultKeywords = String(defaultKeywords).trim();
    if (metaKeywords !== undefined) updateData.metaKeywords = String(metaKeywords).trim();
    if (analytics !== undefined) updateData.analytics = String(analytics).trim();
    if (favicon !== undefined) updateData.favicon = String(favicon);
    if (faviconName !== undefined) updateData.faviconName = String(faviconName).trim();

    const settings = await SeoSettings.findOneAndUpdate(
      { key: "global" },
      { $set: updateData, $setOnInsert: { key: "global" } },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "SEO settings saved successfully",
      data: settings,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getSeoEntries = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "All Status") {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim(), "i");
      filter.$or = [{ page: rx }, { title: rx }, { keywords: rx }, { description: rx }];
    }

    const entries = await SeoEntry.find(filter).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, data: entries });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createSeoEntry = async (req, res) => {
  try {
    const { page, slug, title, description, keywords, status } = req.body || {};
    if (!page || !String(page).trim()) {
      return res.status(400).json({ success: false, message: "Page name is required" });
    }
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "SEO title is required" });
    }

    const entry = await SeoEntry.create({
      page: String(page).trim(),
      slug: slug ? toSlug(slug) : toSlug(page),
      title: String(title).trim(),
      description: description ? String(description).trim() : "",
      keywords: keywords ? String(keywords).trim() : "",
      status: status === "Inactive" ? "Inactive" : "Active",
      date: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "SEO details added",
      data: entry,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateSeoEntry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid SEO entry ID" });
    }

    const { page, slug, title, description, keywords, status } = req.body || {};
    if (!page || !String(page).trim() || !title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Page and SEO title are required" });
    }

    const updated = await SeoEntry.findByIdAndUpdate(
      id,
      {
        page: String(page).trim(),
        slug: slug ? toSlug(slug) : toSlug(page),
        title: String(title).trim(),
        description: description ? String(description).trim() : "",
        keywords: keywords ? String(keywords).trim() : "",
        status: status === "Inactive" ? "Inactive" : "Active",
        date: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "SEO entry not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Changes saved",
      data: updated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const toggleSeoEntryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid SEO entry ID" });
    }

    const existing = await SeoEntry.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "SEO entry not found" });
    }

    existing.status = existing.status === "Active" ? "Inactive" : "Active";
    existing.date = new Date();
    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Status updated",
      data: existing,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteSeoEntry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid SEO entry ID" });
    }

    const deleted = await SeoEntry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "SEO entry not found" });
    }

    return res.status(200).json({
      success: true,
      message: "SEO details deleted",
      data: deleted,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getSeoSettings,
  updateSeoSettings,
  getSeoEntries,
  createSeoEntry,
  updateSeoEntry,
  toggleSeoEntryStatus,
  deleteSeoEntry,
};
