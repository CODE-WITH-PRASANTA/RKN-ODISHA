const mongoose = require("mongoose");
const Enquiry = require("../model/enquiryModel");

const getEnquiries = async (req, res) => {
  try {
    const items = await Enquiry.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createEnquiry = async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const phone = String(req.body?.phone || "").trim();
    const category = req.body?.category || "General";
    const status = req.body?.status || "New";
    const message = String(req.body?.message || "").trim();

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: "Name, email, and message are required" });
    }

    const created = await Enquiry.create({ name, email, phone, category, status, message });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
    }
    const existing = await Enquiry.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Enquiry not found" });
    }

    const { name, email, phone, category, status, message } = req.body || {};
    if (name !== undefined && String(name).trim()) existing.name = String(name).trim();
    if (email !== undefined && String(email).trim()) existing.email = String(email).trim().toLowerCase();
    if (phone !== undefined) existing.phone = String(phone).trim();
    if (category) existing.category = category;
    if (status) existing.status = status;
    if (message !== undefined && String(message).trim()) existing.message = String(message).trim();

    await existing.save();
    return res.status(200).json({ success: true, data: existing });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
    }
    const deleted = await Enquiry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Enquiry not found" });
    }
    return res.status(200).json({ success: true, message: "Enquiry deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getEnquiries, createEnquiry, updateEnquiry, deleteEnquiry };
