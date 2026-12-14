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

router.get("/", getAdvertisements);
router.get("/:id", getAdvertisementById);
router.post("/", upload.single("image"), createAdvertisement);
router.put("/:id", upload.single("image"), updateAdvertisement);
router.patch("/:id/status", toggleAdvertisementStatus);
router.delete("/:id", deleteAdvertisement);

module.exports = router;
