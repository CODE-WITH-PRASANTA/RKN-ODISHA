const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getSponsoredContent,
  getSponsoredContentById,
  createSponsoredContent,
  updateSponsoredContent,
  toggleSponsoredContentStatus,
  deleteSponsoredContent,
} = require("../controller/sponsoredContentController");

const router = express.Router();

router.get("/", getSponsoredContent);
router.get("/:id", getSponsoredContentById);
router.post("/", upload.single("image"), createSponsoredContent);
router.put("/:id", upload.single("image"), updateSponsoredContent);
router.patch("/:id/status", toggleSponsoredContentStatus);
router.delete("/:id", deleteSponsoredContent);

module.exports = router;
