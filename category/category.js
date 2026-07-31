const CATEGORY_SLUG_TO_NAME = {
  "sports-shoes": "Sports Shoes",
  "casual-shoes": "Casual Shoes",
  "formal-shoes": "Formal Shoes",
  accessories: "Accessories"
};

function formatRwf(value) {
  return `RWF ${Number(value || 0).toLocaleString("en-US")}`;
}

function getCategorySlugFromPath() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const categoryIndex = segments.indexOf("category");

  if (categoryIndex === -1 || !segments[categoryIndex + 1]) {
    return null;
  }

  return segments[categoryIndex + 1].toLowerCase();
}

function createProductCard(product) {
  const imageMarkup = product.image
    ? `<img src="${product.image}" alt="${product.name || "Product"}" />`
    : `<div class="product-image-fallback" aria-label="No image available"></div>`;

  return `
    <article class="product-card">
      <div class="product-image">
        ${imageMarkup}
      </div>
      <h3>${product.name || "Unnamed Product"}</h3>
      <p class="product-page-price">${formatRwf(product.price)}</p>
      <a class="btn btn-primary" href="/product.html?id=${encodeURIComponent(product.id)}">View Product</a>
    </article>
  `;
}

function setStatus(message, isError) {
  const statusEl = document.getElementById("category-status");
  if (!statusEl) return;

  statusEl.textContent = message;
  statusEl.style.color = isError ? "#b91c1c" : "#555";
}

function renderProducts(products) {
  const grid = document.getElementById("category-products-grid");
  if (!grid) return;

  if (!products.length) {
    grid.innerHTML = "";
    setStatus("No products found");
    return;
  }

  grid.innerHTML = products
    .map(function (item) {
      return createProductCard(item);
    })
    .join("");

  setStatus("");
}

function loadCategoryProducts() {
  const slug = getCategorySlugFromPath();
  const categoryName = slug ? CATEGORY_SLUG_TO_NAME[slug] : null;

  const titleEl = document.getElementById("category-title");
  if (!categoryName) {
    if (titleEl) titleEl.textContent = "Category";
    setStatus("No products found", true);
    return;
  }

  if (titleEl) titleEl.textContent = categoryName;
  setStatus("Loading products...");

  db.collection("products")
    .where("category", "==", categoryName)
    .get()
    .then(function (snapshot) {
      const products = snapshot.docs.map(function (doc) {
        return {
          id: doc.id,
          ...doc.data()
        };
      });

      renderProducts(products);
    })
    .catch(function () {
      setStatus("Failed to load products", true);
    });
}

document.addEventListener("DOMContentLoaded", loadCategoryProducts);
