const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  toggleNewsStatus,
  deleteNews,
} = require("../controller/newsController");

const router = express.Router();

router.get("/", getNews);
router.get("/:id", getNewsById);
router.post("/", upload.single("image"), createNews);
router.put("/:id", upload.single("image"), updateNews);
router.patch("/:id/status", toggleNewsStatus);
router.delete("/:id", deleteNews);

module.exports = router;
