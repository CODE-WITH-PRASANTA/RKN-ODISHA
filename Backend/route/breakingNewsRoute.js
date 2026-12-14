const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getBreakingNews,
  getBreakingNewsById,
  createBreakingNews,
  updateBreakingNews,
  toggleBreakingNewsStatus,
  deleteBreakingNews,
} = require("../controller/breakingNewsController");

const router = express.Router();

router.get("/", getBreakingNews);
router.get("/:id", getBreakingNewsById);
router.post("/", upload.single("image"), createBreakingNews);
router.put("/:id", upload.single("image"), updateBreakingNews);
router.patch("/:id/status", toggleBreakingNewsStatus);
router.delete("/:id", deleteBreakingNews);

module.exports = router;
