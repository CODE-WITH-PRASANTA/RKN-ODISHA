const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/upload");
const {
  signup,
  login,
  googleLogin,
  logout,
  getMe,
  updateProfile,
  saveAddresses,
  resetPassword,
  createOrder,
  getMyOrders,
} = require("../controller/authController");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleLogin);
router.post("/logout", logout);

router.get("/me", requireAuth, getMe);
router.put("/profile", requireAuth, upload.single("profilePicture"), updateProfile);
router.put("/addresses", requireAuth, saveAddresses);
router.put("/reset-password", requireAuth, resetPassword);
router.post("/orders", requireAuth, createOrder);
router.get("/orders", requireAuth, getMyOrders);

module.exports = router;
