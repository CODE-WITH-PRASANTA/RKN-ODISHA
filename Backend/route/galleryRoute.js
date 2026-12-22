const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getGalleryItems,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} = require("../controller/galleryController");

const router = express.Router();

router.get("/", getGalleryItems);
router.post("/", upload.single("image"), createGalleryItem);
router.put("/:id", upload.single("image"), updateGalleryItem);
router.delete("/:id", deleteGalleryItem);

module.exports = router;
