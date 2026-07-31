function formatRwf(value) {
  return `RWF ${Number(value || 0).toLocaleString("en-US")}`;
}

function buildWhatsAppMessage(cart) {
  let message = "Hello, I want to order:\n\n";
  let total = 0;

  cart.forEach(function (item) {
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 0;
    const itemTotal = price * quantity;
    const size = item.size ? String(item.size) : "";
    const color = item.color ? String(item.color) : "";
    total += itemTotal;

    message += `- ${item.name}\n`;
    if (size) {
      message += `  Size: ${size}\n`;
    }
    if (color) {
      message += `  Color: ${color}\n`;
    }
    message += `  Quantity: ${quantity}\n`;
    message += `  Price: ${price} RWF\n\n`;
  });

  message += `Total: ${total} RWF`;
  return encodeURIComponent(message);
}

function getExistingWhatsAppNumber() {
  const whatsappEl = document.querySelector(".whatsapp-link");
  if (!whatsappEl) return null;

  const href = whatsappEl.getAttribute("href") || "";
  const waMatch = href.match(/wa\.me\/(\d+)/i);
  if (waMatch && waMatch[1]) return waMatch[1];

  const phoneMatch = href.match(/phone=(\d+)/i);
  if (phoneMatch && phoneMatch[1]) return phoneMatch[1];

  return null;
}

function setCartState(message) {
  const stateEl = document.getElementById("cart-state");
  if (!stateEl) return;
  stateEl.textContent = message;
}

function renderCart(items) {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  const summaryEl = document.getElementById("cart-summary");

  if (!container || !totalEl) return;

  if (!items.length) {
    container.innerHTML = `
      <div class="cart-empty">
        <p class="cart-empty-title">Your cart is empty</p>
        <a class="btn btn-primary" href="index.html#products">Start Shopping</a>
      </div>
    `;
    totalEl.textContent = "RWF 0";
    if (summaryEl) {
      summaryEl.hidden = true;
    }
    setCartState("");
    return;
  }

  if (summaryEl) {
    summaryEl.hidden = false;
  }
  setCartState("");

  const total = items.reduce(function (sum, item) {
    return sum + (Number(item.price) || 0) * (Number(item.quantity) || 0);
  }, 0);

  container.innerHTML = items
    .map(function (item) {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;
      const itemTotal = quantity * price;
      const rawSize = item.size ? String(item.size) : "";
      const rawColor = item.color ? String(item.color) : "";
      const sizeInfo = rawSize ? `<p class="cart-item-size">Size: ${rawSize}</p>` : "";
      const colorInfo = rawColor ? `<p class="cart-item-size">Color: ${rawColor}</p>` : "";

      const imageMarkup = item.image
        ? `<img src="${item.image}" alt="${item.name || "Product"}" />`
        : `<div class="product-image-fallback" aria-label="No image available"></div>`;

      return `
        <article class="product-card cart-item-card">
          <div class="product-image cart-item-image">
            ${imageMarkup}
          </div>
          <div class="cart-item-content">
            <h3 class="cart-item-name">${item.name || "Unnamed Product"}</h3>
            ${sizeInfo}
            ${colorInfo}
            <p class="cart-item-price">Price per item: ${formatRwf(price)}</p>

            <div class="cart-qty-row">
              <span class="cart-qty-label">Quantity</span>
              <div class="cart-qty-controls">
                <button class="btn btn-outline decrease" type="button" data-id="${String(item.id)}" data-size="${rawSize}" data-color="${rawColor}" aria-label="Decrease quantity">-</button>
                <span class="cart-qty-value">${quantity}</span>
                <button class="btn btn-outline increase" type="button" data-id="${String(item.id)}" data-size="${rawSize}" data-color="${rawColor}" aria-label="Increase quantity">+</button>
              </div>
            </div>
          </div>

          <div class="cart-item-summary">
            <p class="cart-subtotal-label">Subtotal</p>
            <p class="cart-subtotal-value">${formatRwf(itemTotal)}</p>
            <button class="btn btn-outline remove-item" type="button" data-id="${String(item.id)}" data-size="${rawSize}" data-color="${rawColor}">Remove</button>
          </div>
        </article>
      `;
    })
    .join("");

  totalEl.textContent = formatRwf(total);
}

function removeCartItem(id, size, color) {
  const items = (typeof window.getCart === "function" ? window.getCart() : []).filter(function (item) {
    return !(
      String(item.id) === String(id) &&
      String(item.size || "") === String(size || "") &&
      String(item.color || "") === String(color || "")
    );
  });

  if (typeof window.saveCart === "function") {
    window.saveCart(items);
  }
}

function increaseQty(id, size, color) {
  const items = typeof window.getCart === "function" ? window.getCart() : [];
  const next = items.map(function (item) {
    if (
      !(
        String(item.id) === String(id) &&
        String(item.size || "") === String(size || "") &&
        String(item.color || "") === String(color || "")
      )
    ) return item;
    return {
      ...item,
      quantity: (Number(item.quantity) || 0) + 1
    };
  });

  if (typeof window.saveCart === "function") {
    window.saveCart(next);
  }
}

function decreaseQty(id, size, color) {
  const items = typeof window.getCart === "function" ? window.getCart() : [];
  const next = [];

  items.forEach(function (item) {
    if (
      !(
        String(item.id) === String(id) &&
        String(item.size || "") === String(size || "") &&
        String(item.color || "") === String(color || "")
      )
    ) {
      next.push(item);
      return;
    }

    const updatedQty = (Number(item.quantity) || 0) - 1;
    if (updatedQty > 0) {
      next.push({
        ...item,
        quantity: updatedQty
      });
    }
  });

  if (typeof window.saveCart === "function") {
    window.saveCart(next);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const container = document.getElementById("cart-items");
  if (container) {
    container.addEventListener("click", function (event) {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const itemId = target.getAttribute("data-id");
      const itemSize = target.getAttribute("data-size") || "";
      const itemColor = target.getAttribute("data-color") || "";
      if (!itemId) return;

      if (target.classList.contains("increase")) {
        increaseQty(itemId, itemSize, itemColor);
        return;
      }

      if (target.classList.contains("decrease")) {
        decreaseQty(itemId, itemSize, itemColor);
        return;
      }

      if (target.classList.contains("remove-item")) {
        removeCartItem(itemId, itemSize, itemColor);
      }
    });
  }

  const cart = typeof window.getCart === "function" ? window.getCart() : [];
  renderCart(cart);

  const orderBtn = document.getElementById("whatsapp-order");
  orderBtn?.addEventListener("click", function () {
    const currentCart = typeof window.getCart === "function" ? window.getCart() : [];

    if (!currentCart.length) {
      alert("Cart is empty");
      return;
    }

    const phoneNumber = getExistingWhatsAppNumber();
    if (!phoneNumber) {
      alert("WhatsApp contact not available");
      return;
    }

    const message = buildWhatsAppMessage(currentCart);
    const url = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(url, "_blank");
  });
});

window.renderCartPage = renderCart;
window.increaseQty = increaseQty;
window.decreaseQty = decreaseQty;
