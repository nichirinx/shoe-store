const CART_KEY = "cart";

function normalizeCartItem(item, index) {
  const safeId = String(item && item.id ? item.id : "").trim() || `item-${index}`;
  const hasSizeField = !!(item && Object.prototype.hasOwnProperty.call(item, "size"));
  const hasColorField = !!(item && Object.prototype.hasOwnProperty.call(item, "color"));

  return {
    id: safeId,
    name: item && item.name ? item.name : "Unknown product",
    price: Number(item && item.price) || 0,
    image: item && item.image ? item.image : "",
    quantity: Math.max(1, Number(item && item.quantity) || 1),
    size: hasSizeField ? (item.size == null ? null : String(item.size)) : null,
    color: hasColorField ? (item.color == null ? null : String(item.color)) : null
  };
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeCartItem);
  } catch (_error) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));

  if (typeof window.updateCartBadge === "function") {
    window.updateCartBadge();
  }

  if (typeof window.renderCartPage === "function") {
    window.renderCartPage(getCart());
  }

  if (typeof window.renderProductCartUI === "function") {
    window.renderProductCartUI();
  }
}

window.CART_KEY = CART_KEY;
window.getCart = getCart;
window.saveCart = saveCart;
window.setCart = saveCart;
