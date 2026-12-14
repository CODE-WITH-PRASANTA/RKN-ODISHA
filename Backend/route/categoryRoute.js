const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
} = require("../controller/categoryController");

const router = express.Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);
router.post("/", upload.single("image"), createCategory);
router.put("/:id", upload.single("image"), updateCategory);
router.patch("/:id/status", toggleCategoryStatus);
router.delete("/:id", deleteCategory);

module.exports = router;
