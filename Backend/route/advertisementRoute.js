const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getAdvertisements,
  getAdvertisementById,
  createAdvertisement,
  updateAdvertisement,
  toggleAdvertisementStatus,
  deleteAdvertisement,
} = require("../controller/advertisementController");

const router = express.Router();

const adUpload = upload.fields([
  { name: "images", maxCount: 10 },
  { name: "image", maxCount: 1 },
]);

router.get("/", getAdvertisements);
router.get("/:id", getAdvertisementById);
router.post("/", adUpload, createAdvertisement);
router.put("/:id", adUpload, updateAdvertisement);
router.patch("/:id/status", toggleAdvertisementStatus);
router.delete("/:id", deleteAdvertisement);

module.exports = router;
