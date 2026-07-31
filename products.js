const PRODUCTS_STORAGE_KEY = "bello-store-products";

const DEFAULT_PRODUCTS = [];

function normalizeProduct(product) {
  const fallback = {
    id: String(Date.now()),
    name: "Unnamed Product",
    category: "Casual Shoes",
    price: 0,
    image: "",
    description: "",
    colors: [{ name: "Default" }],
    stock: { status: "out-of-stock" }
  };

  const safeColors = Array.isArray(product?.colors) && product.colors.length
    ? product.colors
        .filter((color) => color && color.name)
        .map((color) => ({
          name: String(color.name).trim(),
          ...(color.image ? { image: String(color.image).trim() } : {})
        }))
    : fallback.colors;

  const stockStatus = product?.stock?.status === "in-stock" ? "in-stock" : "out-of-stock";
  const normalized = {
    id: String(product?.id ?? fallback.id),
    name: String(product?.name ?? fallback.name).trim(),
    category: String(product?.category ?? fallback.category).trim(),
    price: Number(product?.price ?? fallback.price),
    image: String(product?.image ?? fallback.image).trim(),
    description: String(product?.description ?? fallback.description).trim(),
    colors: safeColors,
    stock: {
      status: stockStatus,
      ...(typeof product?.stock?.quantity === "number" ? { quantity: product.stock.quantity } : {})
    }
  };

  return normalized;
}

function getStoredProducts() {
  if (typeof window === "undefined" || !window.localStorage) return [];

  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.map(normalizeProduct);
  } catch (_error) {
    return [];
  }
}

function getStoreProducts() {
  return [...DEFAULT_PRODUCTS, ...getStoredProducts()];
}

function addStoreProduct(product) {
  const normalized = normalizeProduct(product);

  if (typeof window === "undefined" || !window.localStorage) {
    return normalized;
  }

  const existing = getStoredProducts();
  existing.push(normalized);
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(existing));

  return normalized;
}

if (typeof window !== "undefined") {
  window.PRODUCTS_STORAGE_KEY = PRODUCTS_STORAGE_KEY;
  window.getStoreProducts = getStoreProducts;
  window.addStoreProduct = addStoreProduct;
}

const PRODUCTS = typeof window !== "undefined" ? getStoreProducts() : DEFAULT_PRODUCTS;
