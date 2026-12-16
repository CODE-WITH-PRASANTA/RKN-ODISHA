const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");
const Order = require("../model/orderModel");
const User = require("../model/userModel");
const Cart = require("../model/cartModel");

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_test_TppGgVggUkbJv4";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "PMTMnawtXe2ZEHUUPT2JMzoN";

const getRazorpayClient = () =>
  new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
  });

const createCheckoutOrder = async (req, res) => {
  try {
    const { items, subtotal, discount, shipping, total, couponCode, shippingAddress } = req.body || {};
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ success: false, message: "Cart items are required" });
    }

    const numericTotal = Math.max(1, Number(total) || 0);
    const user = await User.findById(req.user.id).select("name email").lean();

    const order = await Order.create({
      userId: req.user.id,
      customerName: user?.name || shippingAddress?.fullName || "Customer",
      customerEmail: user?.email || req.user.email || "",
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
      total: numericTotal,
      couponCode: String(couponCode || ""),
      shippingAddress: shippingAddress || {},
      paymentMethod: "Razorpay",
      paymentStatus: "Pending",
      status: "Pending",
    });

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(numericTotal * 100),
      currency: "INR",
      receipt: order._id.toString(),
    });

    order.razorpayOrderId = rzpOrder.id;
    await order.save();

    await Cart.findOneAndUpdate({ userId: req.user.id }, { $set: { items: [] } }).catch(() => {});

    return res.status(201).json({
      success: true,
      order,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency || "INR",
      keyId: RAZORPAY_KEY_ID,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Checkout failed" });
  }
};

const retryOrderPayment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const order = await Order.findOne({ _id: id, userId: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    if (order.paymentStatus === "Paid") {
      return res.status(400).json({ success: false, message: "Order is already paid" });
    }

    const amountPaise = Math.max(100, Math.round((Number(order.total) || 1) * 100));
    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `${order._id.toString()}_retry`,
    });

    order.razorpayOrderId = rzpOrder.id;
    await order.save();

    return res.status(200).json({
      success: true,
      order,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency || "INR",
      keyId: RAZORPAY_KEY_ID,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Retry payment failed" });
  }
};

const verifyRazorpayPayment = async (req, res) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const order = await Order.findOne({ _id: orderId, userId: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const expectedSig = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSig !== razorpay_signature) {
      order.paymentStatus = "Failed";
      await order.save();
      return res.status(400).json({ success: false, message: "Payment signature verification failed" });
    }

    order.paymentStatus = "Paid";
    order.razorpayOrderId = razorpay_order_id || order.razorpayOrderId;
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    if (order.status === "Pending") {
      order.status = "Processing";
    }
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Verification error" });
  }
};

const markPaymentFailed = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const order = await Order.findOne({ _id: id, userId: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (order.paymentStatus !== "Paid") {
      order.paymentStatus = "Failed";
      await order.save();
    }

    return res.status(200).json({ success: true, data: order });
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

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }
    const order = await Order.findOne({ _id: id, userId: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllOrdersAdmin = async (_req, res) => {
  try {
    const orders = await Order.find({ paymentStatus: "Paid" })
      .populate("userId", "name email profilePicture")
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateOrderAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const { status, paymentStatus, tracking } = req.body || {};
    const updateFields = {};
    if (status) updateFields.status = status;
    if (paymentStatus) updateFields.paymentStatus = paymentStatus;
    if (tracking && typeof tracking === "object") {
      if (tracking.nearestHub !== undefined) {
        updateFields["tracking.nearestHub"] = String(tracking.nearestHub || "").trim();
      }
      if (tracking.expectedDate !== undefined) {
        updateFields["tracking.expectedDate"] = String(tracking.expectedDate || "").trim();
      }
      if (tracking.speedPostId !== undefined) {
        updateFields["tracking.speedPostId"] = String(tracking.speedPostId || "").trim();
      }
      if (tracking.deliveryBoyName !== undefined) {
        updateFields["tracking.deliveryBoyName"] = String(tracking.deliveryBoyName || "").trim();
      }
    }

    const updated = await Order.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).populate("userId", "name email profilePicture");

    if (!updated) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteOrderAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }
    const deleted = await Order.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.status(200).json({ success: true, message: "Order deleted", data: deleted });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createCheckoutOrder,
  retryOrderPayment,
  verifyRazorpayPayment,
  markPaymentFailed,
  getMyOrders,
  getOrderById,
  getAllOrdersAdmin,
  updateOrderAdmin,
  deleteOrderAdmin,
};
