const express = require("express");
const {
  getYoutubeVideos,
  getYoutubeVideoById,
  createYoutubeVideo,
  updateYoutubeVideo,
  toggleYoutubeVideoStatus,
  deleteYoutubeVideo,
} = require("../controller/youtubeVideoController");

const router = express.Router();

router.get("/", getYoutubeVideos);
router.get("/:id", getYoutubeVideoById);
router.post("/", createYoutubeVideo);
router.put("/:id", updateYoutubeVideo);
router.patch("/:id/status", toggleYoutubeVideoStatus);
router.delete("/:id", deleteYoutubeVideo);

module.exports = router;
