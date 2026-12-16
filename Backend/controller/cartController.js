const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Cart = require("../model/cartModel");
const Product = require("../model/productModel");
const { JWT_SECRET, COOKIE_NAME } = require("../middleware/authMiddleware");

const CART_SID_COOKIE = "rkn_cart_sid";

const getIdentity = (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded?.id && mongoose.Types.ObjectId.isValid(decoded.id)) {
        return { userId: decoded.id, sessionId: "" };
      }
    } catch {
      // fall back to guest session cookie
    }
  }

  let sid = String(req.cookies?.[CART_SID_COOKIE] || req.headers["x-cart-session"] || "").trim();
  if (!sid) {
    sid = crypto.randomBytes(16).toString("hex");
    res.cookie(CART_SID_COOKIE, sid, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
  }
  return { userId: null, sessionId: sid };
};

const findOrCreateCart = async ({ userId, sessionId }) => {
  let cart = userId
    ? await Cart.findOne({ userId })
    : await Cart.findOne({ sessionId, userId: null });

  if (!cart) {
    cart = await Cart.create({
      userId: userId || null,
      sessionId: userId ? "" : sessionId,
      items: [],
    });
  }
  return cart;
};

const formatCartResponse = async (cart) => {
  await cart.populate("items.productId");
  const validItems = [];
  let dirty = false;

  for (const entry of cart.items) {
    const p = entry.productId;
    if (!p || p.status === "Inactive") {
      dirty = true;
      continue;
    }
    const maxStock = Math.max(0, Number(p.stock) || 0);
    const qty = maxStock > 0 ? Math.min(maxStock, Math.max(1, entry.quantity)) : Math.max(1, entry.quantity);
    if (qty !== entry.quantity) dirty = true;

    validItems.push({
      productId: p._id.toString(),
      quantity: qty,
      product: p.toJSON(),
    });
  }

  if (dirty) {
    cart.items = validItems.map((i) => ({ productId: i.productId, quantity: i.quantity }));
    await cart.save();
  }

  const totalCount = validItems.reduce((sum, i) => sum + i.quantity, 0);
  return { items: validItems, totalCount };
};

const getCart = async (req, res) => {
  try {
    const identity = getIdentity(req, res);
    const cart = await findOrCreateCart(identity);
    const payload = await formatCartResponse(cart);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const upsertCartItem = async (req, res) => {
  try {
    const { productId, delta, quantity } = req.body || {};
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Valid productId is required" });
    }

    const product = await Product.findById(productId);
    if (!product || product.status === "Inactive") {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const identity = getIdentity(req, res);
    const cart = await findOrCreateCart(identity);

    const idx = cart.items.findIndex((i) => i.productId.toString() === String(productId));
    const currentQty = idx > -1 ? cart.items[idx].quantity : 0;
    const rawNext =
      quantity !== undefined ? Number(quantity) : currentQty + (Number(delta) || 1);
    const maxStock = Math.max(0, Number(product.stock) || 0);
    const nextQty = maxStock > 0 ? Math.min(maxStock, rawNext) : rawNext;

    if (nextQty <= 0) {
      if (idx > -1) cart.items.splice(idx, 1);
    } else if (idx > -1) {
      cart.items[idx].quantity = Math.floor(nextQty);
    } else {
      cart.items.push({ productId: product._id, quantity: Math.floor(nextQty) });
    }

    await cart.save();
    const payload = await formatCartResponse(cart);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const identity = getIdentity(req, res);
    const cart = await findOrCreateCart(identity);

    cart.items = cart.items.filter((i) => i.productId.toString() !== String(productId));
    await cart.save();

    const payload = await formatCartResponse(cart);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const clearCart = async (req, res) => {
  try {
    const identity = getIdentity(req, res);
    const cart = await findOrCreateCart(identity);

    cart.items = [];
    await cart.save();

    return res.status(200).json({ success: true, items: [], totalCount: 0 });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCart,
  upsertCartItem,
  removeCartItem,
  clearCart,
};
