// ===== Config =====
const WHATSAPP_NUMBER = "250790583873";
const TEMP_CART_KEY = "bello-temp-cart";

const FEATURED_CATEGORIES = [
  { name: "Sports Shoes", image: "images/shai-1.jpg", route: "sports-shoes" },
  { name: "Casual Shoes", image: "images/womens-speedcats.jpeg", route: "casual-shoes" },
  { name: "Formal Shoes", image: "images/duke-dexter.jpg", route: "formal-shoes" },
  { name: "Accessories", image: "images/flat-cap.jpg", route: "accessories" }
];

function formatRwf(value) {
  return `RWF ${Number(value).toLocaleString("en-US")}`;
}

function normalizeCategory(input) {
  if (!input) return null;

  const normalized = String(input).trim().toLowerCase();
  const aliases = {
    sneakers: "Accessories",
    running: "Casual Shoes",
    formal: "Sports Shoes",
    trainers: "Formal Shoes",
    accessories: "Accessories",
    "casual shoes": "Casual Shoes",
    casual: "Casual Shoes",
    "sports shoes": "Sports Shoes",
    sports: "Sports Shoes",
    "athletic shoes": "Sports Shoes",
    athletic: "Sports Shoes",
    "formal shoes": "Formal Shoes",
    "dress shoes": "Formal Shoes"
  };

  return aliases[normalized] || null;
}

function isProductInStock(product) {
  if (!product || !product.stock) return false;
  if (product.stock.status !== "in-stock") return false;
  if (typeof product.stock.quantity === "number") return product.stock.quantity > 0;
  return true;
}

function isProductAlreadyInCart(productId) {
  if (!productId) return false;

  const persistentCart = typeof window.getCart === "function" ? window.getCart() : [];
  const existsInPersistentCart = persistentCart.some(
    (item) => String(item.id) === String(productId)
  );
  if (existsInPersistentCart) return true;

  try {
    const tempItemRaw = sessionStorage.getItem(TEMP_CART_KEY);
    if (!tempItemRaw) return false;
    const tempItem = JSON.parse(tempItemRaw);
    return String(tempItem?.id) === String(productId);
  } catch (_error) {
    return false;
  }
}

function getDefaultSizesForCategory(category) {
  if (category === "Accessories") {
    return ["One Size"];
  }

  if (category === "Formal Shoes") {
    return ["40", "41", "42", "43", "44"];
  }

  return ["38", "39", "40", "41", "42", "43", "44", "45"];
}

function getProductsByCategory(category) {
  return PRODUCTS.filter((product) => product.category === category);
}

function getProductById(productId) {
  return PRODUCTS.find((product) => String(product.id) === String(productId)) || null;
}

function getProductFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get("id");
  const categoryParam = params.get("category");

  if (idParam) {
    const byId = getProductById(idParam);
    if (byId) return byId;
  }

  const normalizedCategory = normalizeCategory(categoryParam);
  if (normalizedCategory) {
    const byCategory = getProductsByCategory(normalizedCategory);
    if (byCategory.length > 0) return byCategory[0];
  }

  return PRODUCTS[0] || null;
}

// ===== Reusable WhatsApp Link Builder =====
function createWhatsAppLink(phoneNumber, message) {
  const cleanNumber = String(phoneNumber).replace(/\D/g, "");
  const text = encodeURIComponent(message);
  return `https://wa.me/${cleanNumber}?text=${text}`;
}

// ===== Apply WhatsApp Links =====
function hydrateWhatsAppLinks() {
  const targets = document.querySelectorAll("[data-wa-target]");

  targets.forEach((el) => {
    const product = el.dataset.product || "a pair of shoes";
    const message = `I want to order ${product}. Please share details.`;
    el.href = createWhatsAppLink(WHATSAPP_NUMBER, message);
  });
}

function hydrateHomepageFeaturedCards() {
  const cards = document.querySelectorAll("#products .product-grid .product-card");
  if (!cards.length) return;

  cards.forEach((card, index) => {
    const category = FEATURED_CATEGORIES[index] || FEATURED_CATEGORIES[0];
    if (!category) return;

    const image = card.querySelector(".product-image img");
    const title = card.querySelector("h3");
    const link = card.querySelector("a");

    if (image) {
      image.src = category.image;
      image.alt = category.name;
    }

    if (title) {
      title.textContent = category.name;
    }

    if (link) {
      link.href = `/category/${category.route}`;
    }
  });
}

// ===== Smooth Scroll + Mobile Menu =====
function setupNavigation() {
  const navLinks = document.querySelectorAll('a[href^="#"]');
  const navMenu = document.getElementById("primary-menu");
  const navToggle = document.querySelector(".nav-toggle");

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });

      if (navMenu && navToggle && navMenu.classList.contains("is-open")) {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  navToggle?.addEventListener("click", () => {
    if (!navMenu) return;
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

// ===== Hero CTA Behavior =====
function setupHeroCTA() {
  const shopNowButton = document.getElementById("shop-now-btn");
  shopNowButton?.addEventListener("click", () => {
    console.log("Shop Now clicked");
  });
}

function fillSizeOptions(product) {
  const sizeField = document.getElementById("size-field");
  const sizeSelect = document.getElementById("product-size");
  if (!sizeField || !sizeSelect) return;

  sizeSelect.innerHTML = "";
  const sizes = getDefaultSizesForCategory(product.category);

  sizes.forEach((size) => {
    const option = document.createElement("option");
    option.value = size;
    option.textContent = size;
    sizeSelect.appendChild(option);
  });

  const label = sizeField.querySelector("label");
  if (label) {
    label.textContent = product.category === "Accessories" ? "Size" : "Select size";
  }
}

function setupColorOptions(product, imageEl) {
  const colorField = document.getElementById("color-field");
  const colorContainer = document.getElementById("product-colors");
  if (!colorField || !colorContainer || !imageEl) {
    return () => null;
  }

  const colors = Array.isArray(product.colors) ? product.colors : [];
  if (!colors.length) {
    colorField.style.display = "none";
    return () => null;
  }

  let selectedColor = colors[0];
  colorContainer.innerHTML = "";

  function applySelectedColor(color) {
    selectedColor = color;
    const nextImage = color.image || product.image;
    if (nextImage) {
      imageEl.src = nextImage;
      imageEl.alt = `${product.name} - ${color.name}`;
    } else {
      imageEl.removeAttribute("src");
      imageEl.alt = `${product.name} - ${color.name}`;
    }

    const allButtons = colorContainer.querySelectorAll(".color-option");
    allButtons.forEach((button) => {
      const isActive = button.dataset.colorName === color.name;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  colors.forEach((color) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "color-option";
    button.dataset.colorName = color.name;
    button.textContent = color.name;
    button.setAttribute("aria-pressed", "false");

    button.addEventListener("click", () => {
      applySelectedColor(color);
    });

    colorContainer.appendChild(button);
  });

  applySelectedColor(selectedColor);

  return () => (selectedColor ? selectedColor.name : null);
}

function setupStockState(product) {
  const stockEl = document.getElementById("stock-status");
  const addToCartButton = document.getElementById("add-to-cart-btn");
  const orderWhatsAppButton = document.getElementById("order-whatsapp-btn");
  if (!stockEl || !addToCartButton) return;

  const inStock = isProductInStock(product);
  const alreadyInCart = isProductAlreadyInCart(product.id);
  const canQuickBuy = inStock && !alreadyInCart;

  stockEl.classList.remove("in-stock", "out-of-stock");
  stockEl.classList.add(inStock ? "in-stock" : "out-of-stock");
  stockEl.textContent = inStock ? "In Stock" : "Out of Stock";

  addToCartButton.disabled = !inStock;
  addToCartButton.textContent = inStock ? "Add to Cart" : "Out of Stock";

  if (orderWhatsAppButton) {
    orderWhatsAppButton.hidden = alreadyInCart;
    orderWhatsAppButton.disabled = !canQuickBuy;
    orderWhatsAppButton.textContent = canQuickBuy ? "Order on WhatsApp" : "Out of Stock";
  }
}

function renderRelatedProducts(currentProduct) {
  const relatedGrid = document.getElementById("related-products-grid");
  if (!relatedGrid || !currentProduct) return;

  relatedGrid.innerHTML = "";

  const relatedProducts = PRODUCTS
    .filter(
      (product) =>
        product.category === currentProduct.category &&
        String(product.id) !== String(currentProduct.id)
    )
    .slice(0, 4);

  relatedProducts.forEach((product) => {
    const relatedImage = product.image
      ? `<img src="${product.image}" alt="${product.name}" />`
      : `<div class="product-image-fallback" aria-label="No image available"></div>`;

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-image">
        ${relatedImage}
      </div>
      <h3>${product.name}</h3>
      <a class="btn btn-outline" href="product.html?id=${encodeURIComponent(product.id)}">View Product</a>
    `;
    relatedGrid.appendChild(card);
  });
}

function setupTempCart(product, getSelectedColor) {
  const addToCartButton = document.getElementById("add-to-cart-btn");
  const sizeSelect = document.getElementById("product-size");
  if (!addToCartButton || !product) return;

  addToCartButton.addEventListener("click", () => {
    if (!isProductInStock(product)) {
      alert("This product is currently out of stock.");
      return;
    }

    const cartItem = {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      color: getSelectedColor ? getSelectedColor() : null,
      size: sizeSelect?.value || "One Size",
      quantity: 1,
      image: product.image
    };

    sessionStorage.setItem(TEMP_CART_KEY, JSON.stringify(cartItem));
    alert(`${product.name} added to temporary cart.`);
    setupStockState(product);
  });
}

function setupWhatsAppOrder(product, getSelectedColor) {
  const orderWhatsAppButton = document.getElementById("order-whatsapp-btn");
  const sizeSelect = document.getElementById("product-size");
  if (!orderWhatsAppButton || !product) return;

  orderWhatsAppButton.addEventListener("click", () => {
    if (!isProductInStock(product)) {
      alert("This product is currently out of stock.");
      return;
    }

    const selectedSize = sizeSelect?.value;
    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }

    const selectedColor = getSelectedColor ? getSelectedColor() : null;
    if (!selectedColor) {
      alert("Please select a color first.");
      return;
    }

    const message = `Hello, I want to order:

Product: ${product.name}
Price: ${product.price} RWF
Size: ${selectedSize}
Color: ${selectedColor}

Is it available?`;

    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = String(WHATSAPP_NUMBER).replace(/\D/g, "");
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    window.open(whatsappURL, "_blank");
  });
}

function setupProductPage() {
  const nameEl = document.getElementById("main-product-name");
  const categoryEl = document.getElementById("main-product-category");
  const descEl = document.getElementById("main-product-description");
  const priceEl = document.getElementById("main-product-price");
  const imageEl = document.getElementById("main-product-image");

  if (!nameEl || !categoryEl || !descEl || !priceEl || !imageEl) return;

  const selectedProduct = getProductFromUrl();
  if (!selectedProduct) return;

  nameEl.textContent = selectedProduct.name;
  categoryEl.textContent = selectedProduct.category;
  descEl.textContent = selectedProduct.description || "";
  priceEl.textContent = formatRwf(selectedProduct.price);
  if (selectedProduct.image) {
    imageEl.src = selectedProduct.image;
    imageEl.alt = selectedProduct.name;
  } else {
    imageEl.removeAttribute("src");
    imageEl.alt = "No image available";
  }

  fillSizeOptions(selectedProduct);
  const getSelectedColor = setupColorOptions(selectedProduct, imageEl);
  setupStockState(selectedProduct);
  setupTempCart(selectedProduct, getSelectedColor);
  setupWhatsAppOrder(selectedProduct, getSelectedColor);
  renderRelatedProducts(selectedProduct);
}

// ===== Init =====
document.addEventListener("DOMContentLoaded", () => {
  hydrateWhatsAppLinks();
  hydrateHomepageFeaturedCards();
  setupNavigation();
  setupHeroCTA();
  setupProductPage();
});
