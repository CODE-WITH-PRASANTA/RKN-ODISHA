const express = require("express");
const { getAnalyticsOverview } = require("../controller/analyticsController");

const router = express.Router();

router.get("/", getAnalyticsOverview);

module.exports = router;
