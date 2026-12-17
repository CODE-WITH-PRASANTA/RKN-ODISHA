const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  toggleAuthorStatus,
  deleteAuthor,
} = require("../controller/authorController");

const router = express.Router();

router.get("/", getAuthors);
router.get("/:id", getAuthorById);
router.post("/", upload.single("photo"), createAuthor);
router.put("/:id", upload.single("photo"), updateAuthor);
router.patch("/:id/status", toggleAuthorStatus);
router.delete("/:id", deleteAuthor);

module.exports = router;
