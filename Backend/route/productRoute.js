const express = require("express");
const { uploadWithPdf } = require("../middleware/upload");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
} = require("../controller/productController");

const router = express.Router();

const productUpload = uploadWithPdf.fields([
  { name: "images", maxCount: 10 },
  { name: "image", maxCount: 1 },
  { name: "returnPolicyFile", maxCount: 1 },
]);

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", productUpload, createProduct);
router.put("/:id", productUpload, updateProduct);
router.patch("/:id/status", toggleProductStatus);
router.delete("/:id", deleteProduct);

module.exports = router;
