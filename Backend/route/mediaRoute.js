const express = require("express");
const { upload } = require("../middleware/upload");
const { getMedia, createMedia, updateMedia, deleteMedia } = require("../controller/mediaController");

const router = express.Router();

router.get("/", getMedia);
router.post("/", upload.array("files", 20), createMedia);
router.put("/:id", upload.single("file"), updateMedia);
router.delete("/:id", deleteMedia);

module.exports = router;
