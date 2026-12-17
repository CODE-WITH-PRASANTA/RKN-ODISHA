const express = require("express");
const {
  getEnquiries,
  createEnquiry,
  updateEnquiry,
  deleteEnquiry,
} = require("../controller/enquiryController");

const router = express.Router();

router.get("/", getEnquiries);
router.post("/", createEnquiry);
router.put("/:id", updateEnquiry);
router.delete("/:id", deleteEnquiry);

module.exports = router;
