const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function launchRazorpayCheckout({
  order,
  razorpayOrderId,
  amount,
  currency = "INR",
  keyId,
  user,
  onSuccess,
  onFailure,
}) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    if (onFailure) {
      onFailure("Failed to load Razorpay SDK. Please check your connection.", order);
    }
    return;
  }

  let handled = false;
  const orderId = order?._id || order?.id;

  const markFailed = async (reason) => {
    if (handled) return;
    handled = true;
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/payment-failed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reason }),
      });
      const data = await res.json().catch(() => ({}));
      if (onFailure) {
        onFailure(reason || "Payment was not completed.", data?.data || order);
      }
    } catch {
      if (onFailure) {
        onFailure(reason || "Payment was not completed.", order);
      }
    }
  };

  const options = {
    key: keyId,
    amount,
    currency,
    name: "RKN Odisha",
    description: `Order ${order?.orderNumber || ""}`.trim(),
    order_id: razorpayOrderId,
    prefill: {
      name: user?.name || order?.customerName || "",
      email: user?.email || order?.customerEmail || "",
      contact: order?.shippingAddress?.phone || "",
    },
    theme: {
      color: "#d11220",
    },
    handler: async function (response) {
      if (handled) return;
      handled = true;
      try {
        const res = await fetch(`${API_BASE}/orders/verify-payment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.success) {
          if (onFailure) {
            onFailure(data?.message || "Payment verification failed.", order);
          }
          return;
        }
        if (onSuccess) {
          onSuccess(data.data);
        }
      } catch (err) {
        if (onFailure) {
          onFailure(err?.message || "Payment verification failed.", order);
        }
      }
    },
    modal: {
      ondismiss: function () {
        markFailed("Payment cancelled by user");
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on("payment.failed", function (response) {
    const desc =
      response?.error?.description ||
      response?.error?.reason ||
      "Payment failed";
    markFailed(desc);
  });
  rzp.open();
}
