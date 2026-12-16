const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const {
  createCheckoutOrder,
  retryOrderPayment,
  verifyRazorpayPayment,
  markPaymentFailed,
  getMyOrders,
  getOrderById,
  getAllOrdersAdmin,
  updateOrderAdmin,
  deleteOrderAdmin,
} = require("../controller/orderController");

const router = express.Router();

router.post("/create-checkout", requireAuth, createCheckoutOrder);
router.post("/verify-payment", requireAuth, verifyRazorpayPayment);
router.post("/:id/retry-payment", requireAuth, retryOrderPayment);
router.post("/:id/payment-failed", requireAuth, markPaymentFailed);
router.get("/my", requireAuth, getMyOrders);
router.get("/:id", requireAuth, getOrderById);

router.get("/", getAllOrdersAdmin);
router.patch("/:id/status", updateOrderAdmin);
router.delete("/:id", deleteOrderAdmin);

module.exports = router;
