const express = require("express");
const { upload } = require("../middleware/upload");
const {
  getProductCategories,
  getProductCategoryById,
  createProductCategory,
  updateProductCategory,
  toggleProductCategoryStatus,
  deleteProductCategory,
} = require("../controller/productCategoryController");

const router = express.Router();

router.get("/", getProductCategories);
router.get("/:id", getProductCategoryById);
router.post("/", upload.single("image"), createProductCategory);
router.put("/:id", upload.single("image"), updateProductCategory);
router.patch("/:id/status", toggleProductCategoryStatus);
router.delete("/:id", deleteProductCategory);

module.exports = router;
