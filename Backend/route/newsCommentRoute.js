const express = require("express");
const {
  getPublishedCommentsByNews,
  createNewsComment,
  getAllNewsComments,
  updateNewsComment,
  toggleNewsCommentStatus,
  deleteNewsComment,
  bulkDeleteNewsComments,
} = require("../controller/newsCommentController");

const router = express.Router();

router.get("/news/:idOrSlug", getPublishedCommentsByNews);
router.get("/", getAllNewsComments);
router.post("/", createNewsComment);
router.post("/bulk-delete", bulkDeleteNewsComments);
router.put("/:id", updateNewsComment);
router.patch("/:id/status", toggleNewsCommentStatus);
router.delete("/:id", deleteNewsComment);

module.exports = router;
