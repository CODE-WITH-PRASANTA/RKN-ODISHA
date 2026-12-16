const express = require("express");
const {
  getCart,
  upsertCartItem,
  removeCartItem,
  clearCart,
} = require("../controller/cartController");

const router = express.Router();

router.get("/", getCart);
router.post("/", upsertCartItem);
router.delete("/:productId", removeCartItem);
router.delete("/", clearCart);

module.exports = router;
