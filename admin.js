const DEFAULT_DESCRIPTIONS_BY_CATEGORY = {
  "Sports Shoes": [
    "Built for performance",
    "Designed for active movement",
    "High comfort for training"
  ],
  "Casual Shoes": [
    "Comfortable everyday wear",
    "Perfect for daily style",
    "Lightweight and versatile"
  ],
  "Formal Shoes": [
    "Refined style for formal occasions",
    "Elegant finish for office and events",
    "Polished design with all-day comfort"
  ],
  Accessories: [
    "Essential accessory for everyday style",
    "Simple, practical, and easy to pair",
    "A clean finishing touch for your look"
  ]
};

const DEFAULT_SIZES = ["38", "39", "40", "41", "42", "43"];
let lastAutoDescription = "";

function hasValidImageUrl(imageValue) {
  return typeof imageValue === "string" && imageValue.trim().length > 0;
}

function isSportsShoesCategory(categoryValue) {
  return String(categoryValue || "").trim().toLowerCase() === "sports shoes";
}

function isNikeAirMaxName(nameValue) {
  return String(nameValue || "").toLowerCase().includes("nike air max");
}

async function removeDuplicateNikeAirMaxWithoutImages() {
  try {
    const snapshot = await db.collection("products").get();
    const deletions = [];

    snapshot.forEach(function (doc) {
      const data = doc.data() || {};
      const category = data.category;
      const name = data.name;
      const imageValue = data.image;

      const isInvalidImage =
        imageValue === null ||
        typeof imageValue === "undefined" ||
        !hasValidImageUrl(imageValue);

      const shouldDelete =
        isSportsShoesCategory(category) &&
        isNikeAirMaxName(name) &&
        isInvalidImage;

      if (!shouldDelete) return;

      const productId = doc.id;
      console.log("Deleting duplicate product:", productId, data.name);

      const deletePromise = db
        .collection("products")
        .doc(productId)
        .delete()
        .catch(function (error) {
          if (error && error.code === "not-found") return;
          console.error("Failed to delete product:", productId, error);
        });

      deletions.push(deletePromise);
    });

    await Promise.allSettled(deletions);
    console.log("Nike Air Max cleanup completed. Deleted products:", deletions.length);
  } catch (error) {
    console.error("Nike Air Max cleanup failed:", error);
  }
}

function getInputs() {
  return {
    nameInput: document.getElementById("name"),
    priceInput: document.getElementById("price"),
    imageInput: document.getElementById("image"),
    categoryInput: document.getElementById("category"),
    descriptionInput: document.getElementById("description"),
    sizesInput: document.getElementById("sizes"),
    colorsInput: document.getElementById("colors"),
    inStockInput: document.getElementById("inStock"),
    colorPresetContainer: document.getElementById("color-presets")
  };
}

function getSelectedPresetColors() {
  const chips = document.querySelectorAll(".color-chip.active");
  return Array.from(chips)
    .map(function (chip) {
      return chip.getAttribute("data-color") || "";
    })
    .filter(function (value) {
      return value.trim().length > 0;
    });
}

function syncColorsInput() {
  const inputs = getInputs();
  const selectedColors = getSelectedPresetColors();
  if (inputs.colorsInput) {
    inputs.colorsInput.value = selectedColors.join(", ");
  }
}

function pickRandomDescription(category) {
  const pool = DEFAULT_DESCRIPTIONS_BY_CATEGORY[category] || [];
  if (!pool.length) return "";
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}

function applyCategoryDefaults() {
  const inputs = getInputs();
  const category = inputs.categoryInput?.value || "";
  const randomDescription = pickRandomDescription(category);

  if (inputs.descriptionInput) {
    const current = inputs.descriptionInput.value.trim();
    const canAutoFill = !current || current === lastAutoDescription;
    if (canAutoFill) {
      inputs.descriptionInput.value = randomDescription;
      lastAutoDescription = randomDescription;
    }
  }

  if (inputs.sizesInput) {
    inputs.sizesInput.value = DEFAULT_SIZES.join(", ");
  }

  if (inputs.inStockInput) {
    inputs.inStockInput.checked = true;
  }
}

function setupColorPresets() {
  const inputs = getInputs();
  const container = inputs.colorPresetContainer;
  if (!container) return;

  container.addEventListener("click", function (event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.classList.contains("color-chip")) return;

    target.classList.toggle("active");
    syncColorsInput();
  });
}

function setupFastFieldFlow() {
  const inputs = getInputs();

  inputs.nameInput?.addEventListener("keydown", function (event) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    inputs.priceInput?.focus();
  });

  inputs.priceInput?.addEventListener("keydown", function (event) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    inputs.imageInput?.focus();
  });
}

function resetAfterSave(keepDefaults) {
  const inputs = getInputs();

  inputs.nameInput.value = "";
  inputs.priceInput.value = "";
  inputs.imageInput.value = "";

  if (!keepDefaults) {
    inputs.categoryInput.value = "";
    inputs.descriptionInput.value = "";
    inputs.sizesInput.value = "";
    inputs.inStockInput.checked = false;
    lastAutoDescription = "";
  }

  const chips = document.querySelectorAll(".color-chip.active");
  chips.forEach(function (chip) {
    chip.classList.remove("active");
  });
  inputs.colorsInput.value = "";

  if (keepDefaults) {
    applyCategoryDefaults();
  }

  inputs.nameInput.focus();
}

function addProduct(saveAndAddAnother) {
  const inputs = getInputs();

  const name = inputs.nameInput.value.trim();
  const priceValue = inputs.priceInput.value.trim();
  const imageUrl = inputs.imageInput.value.trim();
  const category = inputs.categoryInput.value.trim();
  const description = inputs.descriptionInput.value.trim();
  const sizesValue = inputs.sizesInput.value.trim();
  const colorsValue = inputs.colorsInput.value.trim();
  const inStock = inputs.inStockInput.checked;

  if (!name || !priceValue || !category || !description || !colorsValue) {
    alert("Please fill in all required fields");
    return;
  }

  const price = Number(priceValue);
  const sizes = sizesValue
    .split(",")
    .map(function (size) {
      return size.trim();
    })
    .filter(function (size) {
      return size.length > 0;
    });

  const colorNames = colorsValue
    .split(",")
    .map(function (color) {
      return color.trim();
    })
    .filter(function (color) {
      return color.length > 0;
    });

  if (!colorNames.length) {
    alert("Please enter at least one color");
    return;
  }

  const colors = colorNames.map(function (colorName) {
    return {
      name: colorName,
      image: imageUrl
    };
  });

  db.collection("products")
    .add({
      name: name,
      category: category,
      price: price,
      image: imageUrl,
      description: description,
      sizes: sizes,
      colors: colors,
      stock: {
        status: inStock ? "in-stock" : "out-of-stock"
      },
      createdAt: Date.now()
    })
    .then(function () {
      alert("Product added successfully");
      resetAfterSave(Boolean(saveAndAddAnother));
    })
    .catch(function (error) {
      alert("Failed to add product: " + error.message);
    });
}

document.addEventListener("DOMContentLoaded", function () {
  const inputs = getInputs();
  if (inputs.inStockInput) {
    inputs.inStockInput.checked = true;
  }
  if (inputs.sizesInput) {
    inputs.sizesInput.value = DEFAULT_SIZES.join(", ");
  }

  setupColorPresets();
  setupFastFieldFlow();

  inputs.categoryInput?.addEventListener("change", function () {
    applyCategoryDefaults();
  });

  removeDuplicateNikeAirMaxWithoutImages();
});
