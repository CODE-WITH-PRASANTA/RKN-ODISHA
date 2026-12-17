const mongoose = require("mongoose");
const Page = require("../model/pageModel");
const SeoEntry = require("../model/seoEntryModel");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const toSlug = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stripHtml = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const syncPageToSeo = async (pageDoc) => {
  try {
    if (!pageDoc || !pageDoc.slug) return;
    const seoTitle = pageDoc.metaTitle || `${pageDoc.title} | RKN Odisha`;
    const seoDesc =
      pageDoc.metaDescription ||
      pageDoc.description ||
      stripHtml(pageDoc.content).slice(0, 160);
    const seoKeywords =
      pageDoc.metaKeywords ||
      [pageDoc.title, pageDoc.slug, "RKN Odisha"].filter(Boolean).join(", ");

    await SeoEntry.findOneAndUpdate(
      { slug: pageDoc.slug },
      {
        $set: {
          page: pageDoc.title,
          slug: pageDoc.slug,
          title: seoTitle,
          description: seoDesc,
          keywords: seoKeywords,
          status: pageDoc.status === "Published" ? "Active" : "Inactive",
          date: new Date(),
        },
      },
      { new: true, upsert: true }
    );
  } catch (_err) {
    // Non-blocking SEO sync
  }
};

const getPages = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "All Status") {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim(), "i");
      filter.$or = [{ title: rx }, { slug: rx }, { description: rx }];
    }

    const pages = await Page.find(filter).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, data: pages });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getPageById = async (req, res) => {
  try {
    const { id } = req.params;
    const page = isValidObjectId(id)
      ? await Page.findById(id)
      : await Page.findOne({ slug: toSlug(id) });

    if (!page) {
      return res.status(404).json({ success: false, message: "Page not found" });
    }
    return res.status(200).json({ success: true, data: page });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createPage = async (req, res) => {
  try {
    const {
      title,
      slug,
      status,
      content,
      image,
      description,
      metaTitle,
      metaDescription,
      metaKeywords,
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Page title is required" });
    }

    const normalizedSlug = toSlug(slug || title);
    if (!normalizedSlug) {
      return res.status(400).json({ success: false, message: "Valid slug is required" });
    }

    const existing = await Page.findOne({ slug: normalizedSlug });
    if (existing) {
      return res.status(409).json({ success: false, message: "A page with this slug already exists" });
    }

    let imageUrl = typeof image === "string" ? image.trim() : "";
    if (req.file) {
      const processed = await processImage(req.file, "pages", req);
      imageUrl = processed.url;
    }

    const page = await Page.create({
      title: String(title).trim(),
      slug: normalizedSlug,
      status: status === "Draft" ? "Draft" : "Published",
      content: content ? String(content) : "",
      image: imageUrl,
      description: description ? String(description).trim() : "",
      metaTitle: metaTitle ? String(metaTitle).trim() : "",
      metaDescription: metaDescription ? String(metaDescription).trim() : "",
      metaKeywords: metaKeywords ? String(metaKeywords).trim() : "",
      date: new Date(),
    });

    await syncPageToSeo(page);

    return res.status(201).json({
      success: true,
      message: "Page added",
      data: page,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updatePage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid page ID" });
    }

    const existing = await Page.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Page not found" });
    }

    const {
      title,
      slug,
      status,
      content,
      image,
      description,
      metaTitle,
      metaDescription,
      metaKeywords,
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Page title is required" });
    }

    const normalizedSlug = toSlug(slug || title);
    if (!normalizedSlug) {
      return res.status(400).json({ success: false, message: "Valid slug is required" });
    }

    const duplicate = await Page.findOne({ slug: normalizedSlug, _id: { $ne: id } });
    if (duplicate) {
      return res.status(409).json({ success: false, message: "A page with this slug already exists" });
    }

    let imageUrl = existing.image || "";
    if (req.file) {
      const processed = await processImage(req.file, "pages", req);
      if (existing.image) removeUploadedFile(existing.image);
      imageUrl = processed.url;
    } else if (image !== undefined) {
      if (!image && existing.image) {
        removeUploadedFile(existing.image);
      }
      imageUrl = String(image).trim();
    }

    const previousSlug = existing.slug;
    existing.title = String(title).trim();
    existing.slug = normalizedSlug;
    existing.status = status === "Draft" ? "Draft" : "Published";
    existing.content = content !== undefined ? String(content) : existing.content;
    existing.image = imageUrl;
    existing.description = description !== undefined ? String(description).trim() : existing.description;
    existing.metaTitle = metaTitle !== undefined ? String(metaTitle).trim() : existing.metaTitle;
    existing.metaDescription =
      metaDescription !== undefined ? String(metaDescription).trim() : existing.metaDescription;
    existing.metaKeywords = metaKeywords !== undefined ? String(metaKeywords).trim() : existing.metaKeywords;
    existing.date = new Date();

    await existing.save();

    if (previousSlug && previousSlug !== existing.slug) {
      await SeoEntry.deleteOne({ slug: previousSlug }).catch(() => {});
    }
    await syncPageToSeo(existing);

    return res.status(200).json({
      success: true,
      message: "Changes saved",
      data: existing,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const togglePageStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid page ID" });
    }

    const existing = await Page.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Page not found" });
    }

    existing.status = existing.status === "Published" ? "Draft" : "Published";
    existing.date = new Date();
    await existing.save();
    await syncPageToSeo(existing);

    return res.status(200).json({
      success: true,
      message: `${existing.title} is now ${existing.status.toLowerCase()}`,
      data: existing,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deletePage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid page ID" });
    }

    const deleted = await Page.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Page not found" });
    }

    if (deleted.image) {
      removeUploadedFile(deleted.image);
    }
    if (deleted.slug) {
      await SeoEntry.deleteOne({ slug: deleted.slug }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: "Page deleted",
      data: deleted,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPages,
  getPageById,
  createPage,
  updatePage,
  togglePageStatus,
  deletePage,
};
