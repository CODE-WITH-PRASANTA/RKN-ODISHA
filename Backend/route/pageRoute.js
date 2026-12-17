const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getPages,
  getPageById,
  createPage,
  updatePage,
  togglePageStatus,
  deletePage,
} = require("../controller/pageController");

const router = express.Router();

router.get("/", getPages);
router.get("/:id", getPageById);
router.post("/", upload.single("image"), createPage);
router.put("/:id", upload.single("image"), updatePage);
router.patch("/:id/status", togglePageStatus);
router.delete("/:id", deletePage);

module.exports = router;
