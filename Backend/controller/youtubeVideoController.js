const mongoose = require("mongoose");
const YoutubeVideo = require("../model/youtubeVideoModel");

const getYoutubeVideos = async (req, res) => {
  try {
    const videos = await YoutubeVideo.find().sort({ createdAt: -1 });
    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch YouTube videos", error: error.message });
  }
};

const getYoutubeVideoById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid video ID" });
    }
    const video = await YoutubeVideo.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }
    res.json(video);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch video", error: error.message });
  }
};

const createYoutubeVideo = async (req, res) => {
  try {
    const url = (req.body.url || "").trim();
    const title = (req.body.title || "").trim();

    if (!url) return res.status(400).json({ message: "YouTube URL is required" });
    if (!title) return res.status(400).json({ message: "Video title is required" });

    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const defaultDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const video = await YoutubeVideo.create({
      url,
      title,
      description: (req.body.description || "").trim(),
      placement: req.body.placement || "Home Page",
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
      date: req.body.date || defaultDate,
    });

    res.status(201).json(video);
  } catch (error) {
    res.status(500).json({ message: "Failed to create YouTube video", error: error.message });
  }
};

const updateYoutubeVideo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid video ID" });
    }

    const video = await YoutubeVideo.findById(id);
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    if (req.body.url !== undefined) {
      const url = req.body.url.trim();
      if (!url) return res.status(400).json({ message: "YouTube URL is required" });
      video.url = url;
    }
    if (req.body.title !== undefined) {
      const title = req.body.title.trim();
      if (!title) return res.status(400).json({ message: "Video title is required" });
      video.title = title;
    }
    if (req.body.description !== undefined) video.description = req.body.description.trim();
    if (req.body.placement !== undefined) video.placement = req.body.placement;
    if (req.body.date !== undefined) video.date = req.body.date;
    if (req.body.status !== undefined) {
      video.status = req.body.status === "Inactive" ? "Inactive" : "Active";
    }

    const updated = await video.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update YouTube video", error: error.message });
  }
};

const toggleYoutubeVideoStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid video ID" });
    }

    const video = await YoutubeVideo.findById(id);
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    const requested = req.body?.status;
    video.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : video.status === "Active"
          ? "Inactive"
          : "Active";

    const updated = await video.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle video status", error: error.message });
  }
};

const deleteYoutubeVideo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid video ID" });
    }

    const deleted = await YoutubeVideo.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Video not found" });
    }

    res.json({ message: "YouTube video deleted", id: deleted._id.toString() });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete YouTube video", error: error.message });
  }
};

module.exports = {
  getYoutubeVideos,
  getYoutubeVideoById,
  createYoutubeVideo,
  updateYoutubeVideo,
  toggleYoutubeVideoStatus,
  deleteYoutubeVideo,
};
