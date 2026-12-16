const express = require("express");
const {
  getPublishedReviewsByProduct,
  createProductReview,
  getAllProductReviews,
  toggleProductReviewStatus,
  deleteProductReview,
} = require("../controller/productReviewController");

const router = express.Router();

router.get("/product/:idOrSlug", getPublishedReviewsByProduct);
router.get("/", getAllProductReviews);
router.post("/", createProductReview);
router.patch("/:id/status", toggleProductReviewStatus);
router.delete("/:id", deleteProductReview);

module.exports = router;
