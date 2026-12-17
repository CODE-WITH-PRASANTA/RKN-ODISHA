const mongoose = require("mongoose");
const Author = require("../model/authorModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const getAuthors = async (req, res) => {
  try {
    const authors = await Author.find().sort({ createdAt: 1 });
    res.json(authors);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch authors", error: error.message });
  }
};

const getAuthorById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid author ID" });
    }
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ message: "Author not found" });
    }
    res.json(author);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch author", error: error.message });
  }
};

const createAuthor = async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const designation = (req.body.designation || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const phone = (req.body.phone || "").trim();

    if (!name || !designation || !email || !phone) {
      return res.status(400).json({ message: "Name, designation, email, and phone are required" });
    }

    const existing = await Author.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "An author with this email already exists" });
    }

    let photoUrl = req.body.photo || "";
    if (req.file) {
      const processed = await processImage(req.file, "authors", req);
      photoUrl = processed.url;
    }

    const author = await Author.create({
      name,
      designation,
      email,
      phone,
      bio: (req.body.bio || "").trim(),
      photo: photoUrl,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
      joined: req.body.joined || new Date().toISOString().slice(0, 10),
    });

    res.status(201).json(author);
  } catch (error) {
    res.status(500).json({ message: "Failed to create author", error: error.message });
  }
};

const updateAuthor = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid author ID" });
    }

    const author = await Author.findById(id);
    if (!author) {
      return res.status(404).json({ message: "Author not found" });
    }

    const name = req.body.name !== undefined ? req.body.name.trim() : author.name;
    const designation = req.body.designation !== undefined ? req.body.designation.trim() : author.designation;
    const email = req.body.email !== undefined ? req.body.email.trim().toLowerCase() : author.email;
    const phone = req.body.phone !== undefined ? req.body.phone.trim() : author.phone;

    if (!name || !designation || !email || !phone) {
      return res.status(400).json({ message: "Name, designation, email, and phone are required" });
    }

    const duplicate = await Author.findOne({ email, _id: { $ne: id } });
    if (duplicate) {
      return res.status(409).json({ message: "An author with this email already exists" });
    }

    author.name = name;
    author.designation = designation;
    author.email = email;
    author.phone = phone;
    if (req.body.bio !== undefined) author.bio = req.body.bio.trim();
    if (req.file) {
      const processed = await processImage(req.file, "authors", req);
      removeUploadedFile(author.photo);
      author.photo = processed.url;
    } else if (req.body.photo !== undefined) {
      if (!req.body.photo) removeUploadedFile(author.photo);
      author.photo = req.body.photo;
    }
    if (req.body.status !== undefined) {
      author.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }

    const updated = await author.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update author", error: error.message });
  }
};

const toggleAuthorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid author ID" });
    }

    const author = await Author.findById(id);
    if (!author) {
      return res.status(404).json({ message: "Author not found" });
    }

    const requested = req.body?.status;
    author.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : author.status === "Active"
          ? "Inactive"
          : "Active";

    const updated = await author.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle author status", error: error.message });
  }
};

const deleteAuthor = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid author ID" });
    }

    const deleted = await Author.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Author not found" });
    }
    removeUploadedFile(deleted.photo);

    res.json({ message: "Author deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete author", error: error.message });
  }
};

module.exports = {
  getAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  toggleAuthorStatus,
  deleteAuthor,
};
