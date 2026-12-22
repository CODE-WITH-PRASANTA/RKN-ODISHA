const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "https://pub-ca88a684069d4094b5da71b608770188.r2.dev").replace(/\/+$/, "");
const STORE_EVENT = "rkn:shop-updated";

export const toProductSlug = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const resolveProductImage = (url = "") => {
  const clean = String(url || "").trim();
  if (!clean) return "";
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i.test(clean)) {
    return clean.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i, `${R2_PUBLIC_URL}/uploads/`);
  }
  if (clean.startsWith("http") || clean.startsWith("data:") || clean.startsWith("blob:")) {
    return clean;
  }
  return `${R2_PUBLIC_URL}${clean.startsWith("/") ? "" : "/"}${clean}`;
};

export const normalizeStoreProduct = (p, idx = 0) => {
  const mrp = Math.max(0, Number(p?.price) || 0);
  const discount = Math.min(100, Math.max(0, Number(p?.discount) || 0));
  const salePrice = discount > 0 ? Math.round(mrp * (1 - discount / 100)) : mrp;
  const rawImg =
    (Array.isArray(p?.images) && p.images.find(Boolean)) || p?.image || "";
  const parsedRating = Number(p?.rating);
  const id = String(p?.id || p?._id || `prod-${idx}`);
  const stock = Math.max(0, Number(p?.stock) || 0);

  return {
    id,
    slug: toProductSlug(p?.title || "") || id,
    name: String(p?.title || "Untitled Product").trim(),
    title: String(p?.title || "Untitled Product").trim(),
    brandName: String(p?.brandName || p?.category || "RKN Store").trim(),
    category: String(p?.category || "").trim(),
    mrp,
    discount,
    price: salePrice,
    stock,
    inStock: stock > 0,
    rating: Number.isFinite(parsedRating) && parsedRating >= 0 ? Math.min(5, parsedRating) : 0,
    image: resolveProductImage(rawImg),
    images: (Array.isArray(p?.images) ? p.images : rawImg ? [rawImg] : [])
      .map(resolveProductImage)
      .filter(Boolean),
  };
};

const emitUpdate = () => {
  window.dispatchEvent(new CustomEvent(STORE_EVENT));
};

export const getWishlistIds = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("rkn_wishlist") || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

export const setWishlistIds = (ids) => {
  try {
    const unique = Array.from(new Set((Array.isArray(ids) ? ids : []).map(String)));
    localStorage.setItem("rkn_wishlist", JSON.stringify(unique));
  } catch {}
  emitUpdate();
};

export const toggleWishlistId = (id) => {
  const key = String(id || "");
  if (!key) return [];
  const current = getWishlistIds();
  const next = current.includes(key)
    ? current.filter((x) => x !== key)
    : [...current, key];
  setWishlistIds(next);
  return next;
};

export const clearWishlist = () => {
  setWishlistIds([]);
};

export const getCartMap = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("rkn_cart_map") || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    for (const [k, v] of Object.entries(parsed)) {
      const qty = Math.floor(Number(v) || 0);
      if (qty > 0) clean[String(k)] = qty;
    }
    return clean;
  } catch {
    return {};
  }
};

export const setCartMapStorage = (map) => {
  const clean = {};
  if (map && typeof map === "object") {
    for (const [k, v] of Object.entries(map)) {
      const qty = Math.floor(Number(v) || 0);
      if (qty > 0) clean[String(k)] = qty;
    }
  }
  try {
    localStorage.setItem("rkn_cart_map", JSON.stringify(clean));
    localStorage.setItem("rkn_cart_ids", JSON.stringify(Object.keys(clean)));
  } catch {}
  emitUpdate();
  return clean;
};

export const updateCartQtyInStore = (id, delta, maxStock = 0) => {
  const key = String(id || "");
  if (!key) return {};
  const prev = getCartMap();
  const current = Number(prev[key]) || 0;
  const rawNext = current + delta;
  const capped = maxStock > 0 ? Math.min(maxStock, rawNext) : rawNext;
  const next = { ...prev };
  if (capped <= 0) {
    delete next[key];
  } else {
    next[key] = capped;
  }
  const result = setCartMapStorage(next);

  fetch(`${API_BASE}/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ productId: key, delta }),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      if (json?.success && Array.isArray(json.items)) {
        syncCartFromServerItems(json.items);
      }
    })
    .catch(() => {});

  return result;
};

export const removeFromCartStore = (id) => {
  const key = String(id || "");
  const next = { ...getCartMap() };
  delete next[key];
  const result = setCartMapStorage(next);

  fetch(`${API_BASE}/cart/${encodeURIComponent(key)}`, {
    method: "DELETE",
    credentials: "include",
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      if (json?.success && Array.isArray(json.items)) {
        syncCartFromServerItems(json.items);
      }
    })
    .catch(() => {});

  return result;
};

export const clearCartStore = () => {
  const result = setCartMapStorage({});
  fetch(`${API_BASE}/cart`, {
    method: "DELETE",
    credentials: "include",
  }).catch(() => {});
  return result;
};

const syncCartFromServerItems = (items = []) => {
  const map = {};
  for (const entry of items) {
    if (entry?.productId && Number(entry.quantity) > 0) {
      map[String(entry.productId)] = Number(entry.quantity);
    }
  }
  return setCartMapStorage(map);
};

export const fetchCartFromDb = async () => {
  try {
    const res = await fetch(`${API_BASE}/cart`, { credentials: "include" });
    if (!res.ok) return [];
    const json = await res.json();
    if (json?.success && Array.isArray(json.items)) {
      syncCartFromServerItems(json.items);
      return json.items;
    }
    return [];
  } catch {
    return [];
  }
};

export const getCartTotalCount = (map = getCartMap()) =>
  Object.values(map).reduce((sum, q) => sum + (Number(q) || 0), 0);

export const subscribeShopStore = (listener) => {
  const onEvent = () => listener();
  window.addEventListener(STORE_EVENT, onEvent);
  window.addEventListener("storage", onEvent);
  return () => {
    window.removeEventListener(STORE_EVENT, onEvent);
    window.removeEventListener("storage", onEvent);
  };
};

export const getStoredUser = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("rkn_user") || "null");
    return parsed && (parsed.id || parsed._id || parsed.email) ? parsed : null;
  } catch {
    return null;
  }
};

export const setStoredUser = (user) => {
  try {
    if (user) {
      localStorage.setItem("rkn_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("rkn_user");
    }
  } catch {}
  emitUpdate();
};

export const fetchAuthMe = async () => {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, { credentials: "include" });
    if (!res.ok) {
      setStoredUser(null);
      return null;
    }
    const json = await res.json();
    if (json?.success && json.user) {
      setStoredUser(json.user);
      return json.user;
    }
    setStoredUser(null);
    return null;
  } catch {
    return getStoredUser();
  }
};

export const logoutUser = async () => {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {}
  setStoredUser(null);
};
