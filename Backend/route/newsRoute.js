const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  toggleNewsStatus,
  toggleHotNews,
  deleteNews,
} = require("../controller/newsController");

const router = express.Router();

const newsUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "gallery", maxCount: 10 },
  { name: "authorImage", maxCount: 1 },
]);

router.get("/", getNews);
router.get("/:id", getNewsById);
router.post("/", newsUpload, createNews);
router.put("/:id", newsUpload, updateNews);
router.patch("/:id/status", toggleNewsStatus);
router.patch("/:id/hot", toggleHotNews);
router.delete("/:id", deleteNews);

module.exports = router;
