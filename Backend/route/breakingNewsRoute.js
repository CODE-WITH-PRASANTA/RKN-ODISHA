const express = require("express");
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
router.post("/", createBreakingNews);
router.put("/:id", updateBreakingNews);
router.patch("/:id/status", toggleBreakingNewsStatus);
router.delete("/:id", deleteBreakingNews);

module.exports = router;
