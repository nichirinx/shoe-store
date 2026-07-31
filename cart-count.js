function updateCartBadge() {
  const cart = typeof window.getCart === "function" ? window.getCart() : [];
  const totalItems = cart.reduce(function (sum, item) {
    return sum + (Number(item.quantity) || 0);
  }, 0);

  const badges = document.querySelectorAll('#cart-count');
  badges.forEach(function (badge) {
    badge.textContent = String(totalItems);
  });
}

window.updateCartBadge = updateCartBadge;
window.updateCartCount = updateCartBadge;
document.addEventListener("DOMContentLoaded", updateCartBadge);
