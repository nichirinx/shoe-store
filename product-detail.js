function formatRwf(value) {
  return `RWF ${Number(value || 0).toLocaleString("en-US")}`;
}

let activeProduct = null;
let selectedSize = null;
let selectedColor = null;
let selectionError = "";

function isAccessoriesCategory(categoryValue) {
  return String(categoryValue || "").trim().toLowerCase() === "accessories";
}

function getAvailableSizes(product) {
  const provided = Array.isArray(product?.sizes)
    ? product.sizes.filter((size) => String(size).trim() !== "")
    : [];

  return provided.map((size) => String(size));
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

function buildSingleProductWhatsAppMessage(product, size, color) {
  const name = product?.name || "Unnamed Product";
  const price = Number(product?.price) || 0;
  const sizeLine = size ? `  Size: ${size}\n` : "";
  const colorLine = color ? `  Color: ${color}\n` : "";
  const message = `Hello, I want to order:

- ${name}
${sizeLine}${colorLine}  Quantity: 1
  Price: ${price} RWF

Thank you.`;

  return encodeURIComponent(message);
}

function orderSingleProductOnWhatsApp(product, size, color) {
  const phoneNumber = getExistingWhatsAppNumber();
  if (!phoneNumber) {
    setState("WhatsApp contact not available", true);
    return;
  }

  const message = buildSingleProductWhatsAppMessage(product, size, color);
  const url = `https://wa.me/${phoneNumber}?text=${message}`;
  window.open(url, "_blank");
}

function getItemFromCart(id, size, color) {
  const items = typeof window.getCart === "function" ? window.getCart() : [];
  return items.find(function (item) {
    return (
      String(item.id) === String(id) &&
      String(item.size ?? "") === String(size ?? "") &&
      String(item.color ?? "") === String(color ?? "")
    );
  }) || null;
}

function addToCart(product, size, color) {
  const items = typeof window.getCart === "function" ? window.getCart() : [];
  const existingIndex = items.findIndex(function (item) {
    return (
      String(item.id) === String(product.id) &&
      String(item.size ?? "") === String(size ?? "") &&
      String(item.color ?? "") === String(color ?? "")
    );
  });

  if (existingIndex >= 0) {
    const currentQty = Number(items[existingIndex].quantity) || 0;
    items[existingIndex].quantity = currentQty + 1;
  } else {
    items.push({
      id: String(product.id),
      name: product.name || "Unnamed Product",
      price: Number(product.price) || 0,
      image: product.image || "",
      quantity: 1,
      size: size ?? null,
      color: color ?? null
    });
  }

  if (typeof window.saveCart === "function") {
    window.saveCart(items);
  }
}

function increaseProductQty(id, size, color) {
  const items = typeof window.getCart === "function" ? window.getCart() : [];
  const next = items.map(function (item) {
    if (
      !(
        String(item.id) === String(id) &&
        String(item.size ?? "") === String(size ?? "") &&
        String(item.color ?? "") === String(color ?? "")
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

function decreaseProductQty(id, size, color) {
  const items = typeof window.getCart === "function" ? window.getCart() : [];
  const next = [];

  items.forEach(function (item) {
    if (
      !(
        String(item.id) === String(id) &&
        String(item.size ?? "") === String(size ?? "") &&
        String(item.color ?? "") === String(color ?? "")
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

function setState(message, isError) {
  const stateEl = document.getElementById("product-state");
  if (!stateEl) return;

  stateEl.textContent = message;
  stateEl.style.color = isError ? "#b91c1c" : "#5f7280";
}

function renderSelectionError() {
  const errorEl = document.getElementById("selection-error");
  if (!errorEl) return;
  errorEl.textContent = selectionError;
}

function setSelectionError(message) {
  selectionError = message || "";
  renderSelectionError();
}

function hasValidSelection() {
  if (!activeProduct) return false;

  const requiresSize = !isAccessoriesCategory(activeProduct.category);
  const requiresColor = !isAccessoriesCategory(activeProduct.category);

  const sizeValid = requiresSize ? Boolean(selectedSize) : true;
  const colorValid = requiresColor ? Boolean(selectedColor) : true;

  return sizeValid && colorValid;
}

function validateSelectionOrShowError() {
  if (hasValidSelection()) {
    setSelectionError("");
    return true;
  }

  setSelectionError("Please select a size and color to continue");
  return false;
}

function setStockStatus(product) {
  const stockEl = document.getElementById("stock-status");
  if (!stockEl) return;

  let inStock = false;

  if (typeof product?.inStock === "boolean") {
    inStock = product.inStock;
  } else if (product?.stock?.status) {
    inStock = product.stock.status === "in-stock";
  }

  stockEl.textContent = inStock ? "In Stock" : "Out of Stock";
  stockEl.classList.remove("in-stock", "out-of-stock");
  stockEl.classList.add(inStock ? "in-stock" : "out-of-stock");
}

function renderColors(product) {
  const container = document.getElementById("product-colors");
  if (!container) return;

  container.innerHTML = "";

  const colors = Array.isArray(product?.colors) ? product.colors : [];

  if (isAccessoriesCategory(product?.category) && colors.length === 1) {
    const onlyColor = typeof colors[0] === "string" ? colors[0] : colors[0]?.name;
    if (onlyColor) {
      selectedColor = String(onlyColor);
    }
  }

  if (selectedColor) {
    const isStillAvailable = colors.some(function (color) {
      const name = typeof color === "string" ? color : color?.name;
      return String(name) === String(selectedColor);
    });
    if (!isStillAvailable) {
      selectedColor = null;
    }
  }

  if (!colors.length) {
    const empty = document.createElement("p");
    empty.className = "product-description";
    empty.textContent = "No colors listed";
    container.appendChild(empty);
    return;
  }

  colors.forEach(function (color) {
    const name = typeof color === "string" ? color : color?.name;
    if (!name) return;

    const colorBtn = document.createElement("button");
    colorBtn.type = "button";
    colorBtn.className = "color-option";
    colorBtn.textContent = String(name);
    colorBtn.setAttribute("aria-pressed", String(selectedColor === String(name)));
    if (selectedColor === String(name)) {
      colorBtn.classList.add("is-active");
    }

    colorBtn.addEventListener("click", function () {
      selectedColor = String(name);
      renderColors(product);
      renderProductCartControls();
      if (hasValidSelection()) {
        setSelectionError("");
      }
      setState("", false);
    });

    container.appendChild(colorBtn);
  });
}

function renderSizes(product) {
  const sizeField = document.querySelector(".size-field");
  const container = document.getElementById("product-sizes");
  if (!container || !sizeField) return;

  container.innerHTML = "";

  const sizes = getAvailableSizes(product);
  const hideSizeUI = isAccessoriesCategory(product?.category) || sizes.length === 0;
  sizeField.hidden = hideSizeUI;

  if (hideSizeUI) {
    selectedSize = null;
    return;
  }

  sizes.forEach(function (size) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "size-option";
    btn.textContent = size;
    btn.setAttribute("aria-pressed", String(selectedSize === size));
    if (selectedSize === size) {
      btn.classList.add("is-active");
    }

    btn.addEventListener("click", function () {
      selectedSize = size;
      renderSizes(product);
      renderProductCartControls();
      if (hasValidSelection()) {
        setSelectionError("");
      }
      setState("", false);
    });

    container.appendChild(btn);
  });
}

function renderProduct(product) {
  const nameEl = document.getElementById("main-product-name");
  const categoryEl = document.getElementById("main-product-category");
  const descEl = document.getElementById("main-product-description");
  const priceEl = document.getElementById("main-product-price");
  const imageEl = document.getElementById("main-product-image");

  if (nameEl) nameEl.textContent = product?.name || "Unnamed Product";
  if (categoryEl) categoryEl.textContent = product?.category || "Uncategorized";
  if (descEl) descEl.textContent = product?.description || "No description available.";
  if (priceEl) priceEl.textContent = formatRwf(product?.price);

  if (imageEl) {
    if (product?.image) {
      imageEl.src = product.image;
      imageEl.alt = product?.name || "Product image";
    } else {
      imageEl.removeAttribute("src");
      imageEl.alt = "No image available";
    }
  }

  setStockStatus(product);
  renderColors(product);
  renderSizes(product);
}

function renderProductCartControls() {
  const mount = document.getElementById("product-cart-controls");
  if (!mount || !activeProduct) return;

  const cartItem = getItemFromCart(activeProduct.id, selectedSize, selectedColor);
  if (!cartItem) {
    mount.innerHTML = `
      <div class="quick-order-actions">
        <button id="add-to-cart" class="btn btn-primary" type="button">Add to Cart</button>
        <button id="order-via-whatsapp" class="btn btn-whatsapp" type="button">Order via WhatsApp</button>
      </div>
    `;
    const addBtn = document.getElementById("add-to-cart");
    const whatsappBtn = document.getElementById("order-via-whatsapp");

    addBtn?.addEventListener("click", function () {
      if (!validateSelectionOrShowError()) {
        return;
      }

      addToCart(activeProduct, selectedSize, selectedColor);
      setSelectionError("");
      setState("Added to cart", false);
    });

    whatsappBtn?.addEventListener("click", function () {
      if (!validateSelectionOrShowError()) {
        return;
      }

      orderSingleProductOnWhatsApp(activeProduct, selectedSize, selectedColor);
    });
    return;
  }

  mount.innerHTML = `
    <div class="action-buttons">
      <button class="btn btn-outline" type="button" id="decrease-product-qty">-</button>
      <p class="price">${selectedSize ? `Size ${selectedSize} • ` : ""}${selectedColor ? `Color ${selectedColor} • ` : ""}Quantity: ${Number(cartItem.quantity) || 0}</p>
      <button class="btn btn-outline" type="button" id="increase-product-qty">+</button>
    </div>
  `;

  document.getElementById("increase-product-qty")?.addEventListener("click", function () {
    increaseProductQty(activeProduct.id, selectedSize, selectedColor);
  });

  document.getElementById("decrease-product-qty")?.addEventListener("click", function () {
    decreaseProductQty(activeProduct.id, selectedSize, selectedColor);
  });
}

function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    setState("Product not found", true);
    return;
  }

  setState("Loading product...", false);

  db.collection("products")
    .doc(id)
    .get()
    .then(function (doc) {
      if (!doc.exists) {
        setState("Product not found", true);
        return;
      }

      const product = {
        id: doc.id,
        ...doc.data()
      };

      activeProduct = product;
      selectedSize = null;
      selectedColor = null;
      selectionError = "";
      renderProduct(product);
      renderProductCartControls();
      renderSelectionError();
      setState("", false);
    })
    .catch(function () {
      setState("Failed to load product", true);
    });
}

document.addEventListener("DOMContentLoaded", loadProduct);
window.renderProductCartUI = renderProductCartControls;
