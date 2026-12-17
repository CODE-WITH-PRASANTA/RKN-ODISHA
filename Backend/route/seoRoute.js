const express = require("express");
const {
  getSeoSettings,
  updateSeoSettings,
  getSeoEntries,
  createSeoEntry,
  updateSeoEntry,
  toggleSeoEntryStatus,
  deleteSeoEntry,
} = require("../controller/seoController");

const router = express.Router();

router.get("/settings", getSeoSettings);
router.put("/settings", updateSeoSettings);

router.get("/entries", getSeoEntries);
router.post("/entries", createSeoEntry);
router.put("/entries/:id", updateSeoEntry);
router.patch("/entries/:id/status", toggleSeoEntryStatus);
router.delete("/entries/:id", deleteSeoEntry);

module.exports = router;
