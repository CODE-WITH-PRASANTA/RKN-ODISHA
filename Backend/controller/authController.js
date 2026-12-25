const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../model/userModel");
const Order = require("../model/orderModel");
const { JWT_SECRET, COOKIE_NAME } = require("../middleware/authMiddleware");
const { processImage, removeUploadedFile } = require("../middleware/upload");

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

const verifyPassword = (password, storedHash) => {
  const [salt, key] = String(storedHash || "").split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
};

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const setAuthCookie = (res, user) => {
  const token = jwt.sign(
    { id: user._id.toString(), email: user.email, role: user.role || "user" },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
  res.cookie(COOKIE_NAME, token, cookieOptions);
};

const signup = async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const phone = String(req.body?.phone || "").trim();
    const password = String(req.body?.password || "");

    if (!name) {
      return res.status(400).json({ success: false, message: "Full name is required" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: "An account with this email already exists" });
    }

    const user = await User.create({
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
    });

    setAuthCookie(res, user);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Signup failed" });
  }
};

const login = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    if (user.status === "Inactive") {
      return res.status(403).json({ success: false, message: "Your account is inactive" });
    }

    setAuthCookie(res, user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Login failed" });
  }
};

const logout = (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return res.status(200).json({ success: true, message: "Logged out successfully" });
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const phone = String(req.body?.phone || "").trim();
    if (!name) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    const existing = await User.findById(req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    existing.name = name;
    existing.phone = phone;

    if (req.file) {
      const processed = await processImage(req.file, "profiles", req);
      if (existing.profilePicture) removeUploadedFile(existing.profilePicture);
      existing.profilePicture = processed.url;
    } else if (req.body?.profilePicture === "") {
      if (existing.profilePicture) removeUploadedFile(existing.profilePicture);
      existing.profilePicture = "";
    }

    await existing.save();
    return res.status(200).json({ success: true, message: "Profile updated", user: existing });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const saveAddresses = async (req, res) => {
  try {
    const incoming = Array.isArray(req.body?.addresses) ? req.body.addresses : [];
    const cleaned = incoming
      .filter((a) => a && a.address && a.city && a.pincode)
      .map((a, idx) => ({
        label: String(a.label || "Home").trim(),
        fullName: String(a.fullName || "").trim(),
        phone: String(a.phone || "").trim(),
        address: String(a.address).trim(),
        city: String(a.city).trim(),
        state: String(a.state || "Odisha").trim(),
        pincode: String(a.pincode).trim(),
        isDefault: Boolean(a.isDefault || idx === 0),
      }));

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { addresses: cleaned } },
      { new: true, runValidators: true }
    );
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({ success: true, message: "Addresses saved", user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Current and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    user.passwordHash = hashPassword(newPassword);
    await user.save();

    return res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const { items, subtotal, discount, shipping, total, couponCode, shippingAddress } = req.body || {};
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ success: false, message: "Cart items are required" });
    }
    const order = await Order.create({
      userId: req.user.id,
      items: items.map((i) => ({
        productId: String(i.productId || i.id || ""),
        name: String(i.name || "Product"),
        price: Number(i.price) || 0,
        quantity: Math.max(1, Number(i.quantity) || 1),
        image: String(i.image || ""),
      })),
      subtotal: Number(subtotal) || 0,
      discount: Number(discount) || 0,
      shipping: Number(shipping) || 0,
      total: Number(total) || 0,
      couponCode: String(couponCode || ""),
      shippingAddress: shippingAddress || {},
    });

    return res.status(201).json({ success: true, message: "Order placed successfully", data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const googleLogin = async (req, res) => {
  try {
    const credential = String(req.body?.credential || "").trim();
    const accessToken = String(req.body?.accessToken || "").trim();
    const expectedClientId = (process.env.GOOGLE_CLIENT_ID || "").trim();

    if (!credential && !accessToken) {
      return res.status(400).json({
        success: false,
        message: "Google credential or access token is required",
      });
    }

    let profile = null;

    if (credential) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      if (!verifyRes.ok) {
        return res.status(401).json({ success: false, message: "Invalid Google ID token" });
      }
      const data = await verifyRes.json();
      if (expectedClientId && data.aud !== expectedClientId) {
        return res.status(401).json({ success: false, message: "Google token audience mismatch" });
      }
      if (data.email_verified !== "true" && data.email_verified !== true) {
        return res.status(401).json({ success: false, message: "Google email is not verified" });
      }
      profile = {
        email: String(data.email || "").trim().toLowerCase(),
        name: String(data.name || data.given_name || "RKN Reader").trim(),
        picture: String(data.picture || "").trim(),
      };
    } else {
      const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!userInfoRes.ok) {
        return res.status(401).json({ success: false, message: "Invalid Google access token" });
      }
      const data = await userInfoRes.json();
      if (data.email_verified !== true && data.email_verified !== "true") {
        return res.status(401).json({ success: false, message: "Google email is not verified" });
      }
      profile = {
        email: String(data.email || "").trim().toLowerCase(),
        name: String(data.name || data.given_name || "RKN Reader").trim(),
        picture: String(data.picture || "").trim(),
      };
    }

    if (!profile.email) {
      return res.status(400).json({ success: false, message: "Unable to read email from Google account" });
    }

    let user = await User.findOne({ email: profile.email });

    if (user) {
      if (user.status === "Inactive") {
        return res.status(403).json({ success: false, message: "Your account is inactive" });
      }
      if (!user.profilePicture && profile.picture) {
        user.profilePicture = profile.picture;
        await user.save();
      }
    } else {
      user = await User.create({
        name: profile.name,
        email: profile.email,
        profilePicture: profile.picture,
        passwordHash: hashPassword(crypto.randomBytes(24).toString("hex")),
      });
    }

    setAuthCookie(res, user);

    return res.status(200).json({
      success: true,
      message: "Signed in with Google successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Google sign-in failed",
    });
  }
};

module.exports = {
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
};
