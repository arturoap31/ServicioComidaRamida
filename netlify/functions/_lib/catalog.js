const VALID_CATEGORIES = new Set(["hamburguesas", "pepitos", "perros", "shawarma", "bebidas"]);
const VALID_TYPES = new Set(["food", "drink"]);

function parseStringArray(value, maxItems = 20) {
  if (!Array.isArray(value)) {
    return [];
  }

  const uniqueValues = new Set();

  for (const entry of value) {
    const normalized = String(entry || "").trim();

    if (normalized) {
      uniqueValues.add(normalized);
    }

    if (uniqueValues.size >= maxItems) {
      break;
    }
  }

  return Array.from(uniqueValues);
}

function normalizeProductInput(rawBody) {
  const name = String(rawBody?.name || "").trim();
  const category = String(rawBody?.category || "").trim().toLowerCase();
  const type = String(rawBody?.type || "").trim().toLowerCase();
  const description = String(rawBody?.description || "").trim();
  const price = Number(rawBody?.price);
  const sizes = parseStringArray(rawBody?.sizes);
  const ingredients = parseStringArray(rawBody?.ingredients);
  const isAvailable = typeof rawBody?.is_available === "boolean" ? rawBody.is_available : true;

  const errors = [];

  if (!name || name.length > 120) {
    errors.push("name must be between 1 and 120 characters");
  }

  if (!VALID_CATEGORIES.has(category)) {
    errors.push("category is invalid");
  }

  if (!VALID_TYPES.has(type)) {
    errors.push("type is invalid");
  }

  if (!Number.isFinite(price) || price <= 0 || price > 99999) {
    errors.push("price must be a positive number");
  }

  if (description.length > 500) {
    errors.push("description too long");
  }

  if (category === "bebidas" && type !== "drink") {
    errors.push("bebidas category must use drink type");
  }

  if (category !== "bebidas" && type !== "food") {
    errors.push("non-bebidas categories must use food type");
  }

  if (typeof isAvailable !== "boolean") {
    errors.push("is_available must be boolean");
  }

  return {
    errors,
    product: {
      name,
      category,
      type,
      price: Number(price.toFixed(2)),
      description,
      sizes: type === "drink" ? sizes : [],
      ingredients: type === "food" ? ingredients : [],
      is_available: isAvailable
    }
  };
}

function mapDbProduct(row) {
  const sizes = Array.isArray(row.sizes_json) ? row.sizes_json : [];
  const ingredients = Array.isArray(row.ingredients_json) ? row.ingredients_json : [];

  return {
    id: `db-${row.id}`,
    db_id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price || 0),
    type: row.type,
    description: row.description || "",
    sizes,
    ingredients,
    additionals: ingredients,
    is_available: row.is_available !== false,
    created_at: row.created_at
  };
}

function toCatalogByCategory(products) {
  const grouped = {
    hamburguesas: [],
    pepitos: [],
    perros: [],
    shawarma: [],
    bebidas: []
  };

  for (const product of products) {
    if (!grouped[product.category]) {
      continue;
    }

    grouped[product.category].push(product);
  }

  return grouped;
}

module.exports = {
  normalizeProductInput,
  mapDbProduct,
  toCatalogByCategory
};
