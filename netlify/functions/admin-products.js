const { getSql } = require("./_lib/db");
const { jsonResponse, parseJsonBody } = require("./_lib/http");
const { isAuthorized } = require("./_lib/admin");
const { normalizeProductInput, mapDbProduct } = require("./_lib/catalog");

function parseProductId(event) {
  const rawId = event.queryStringParameters?.id;
  const parsed = Number(rawId);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

async function listProducts(sql) {
  const rows = await sql`
    SELECT id, name, category, price, type, description, sizes_json, ingredients_json, is_available, created_at
    FROM products
    ORDER BY created_at DESC, id DESC
  `;

  return jsonResponse(200, {
    ok: true,
    products: rows.map(mapDbProduct)
  });
}

async function createProduct(event, sql) {
  const body = parseJsonBody(event);

  if (!body) {
    return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
  }

  const normalized = normalizeProductInput(body);

  if (normalized.errors.length) {
    return jsonResponse(400, {
      ok: false,
      error: "Invalid product payload",
      details: normalized.errors
    });
  }

  const { product } = normalized;
  const [inserted] = await sql`
    INSERT INTO products (name, category, price, type, description, sizes_json, ingredients_json, is_available)
    VALUES (
      ${product.name},
      ${product.category},
      ${product.price},
      ${product.type},
      ${product.description || null},
      ${JSON.stringify(product.sizes)}::jsonb,
      ${JSON.stringify(product.ingredients)}::jsonb,
      ${product.is_available}
    )
    RETURNING id, name, category, price, type, description, sizes_json, ingredients_json, is_available, created_at
  `;

  return jsonResponse(201, {
    ok: true,
    product: mapDbProduct(inserted)
  });
}

async function updateProductAvailability(event, sql) {
  const body = parseJsonBody(event);

  if (!body) {
    return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
  }

  const id = Number(body.id);
  const isAvailable = body.is_available;

  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse(400, { ok: false, error: "Valid product id is required" });
  }

  if (typeof isAvailable !== "boolean") {
    return jsonResponse(400, { ok: false, error: "is_available must be boolean" });
  }

  const [updated] = await sql`
    UPDATE products
    SET is_available = ${isAvailable}
    WHERE id = ${id}
    RETURNING id, name, category, price, type, description, sizes_json, ingredients_json, is_available, created_at
  `;

  if (!updated) {
    return jsonResponse(404, { ok: false, error: "Product not found" });
  }

  return jsonResponse(200, {
    ok: true,
    product: mapDbProduct(updated)
  });
}

async function updateProduct(event, sql) {
  const body = parseJsonBody(event);

  if (!body) {
    return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
  }

  const queryId = parseProductId(event);
  const bodyId = Number(body.id);
  const id = queryId || (Number.isInteger(bodyId) && bodyId > 0 ? bodyId : null);

  if (!id) {
    return jsonResponse(400, { ok: false, error: "Valid product id is required" });
  }

  const normalized = normalizeProductInput(body);

  if (normalized.errors.length) {
    return jsonResponse(400, {
      ok: false,
      error: "Invalid product payload",
      details: normalized.errors
    });
  }

  const { product } = normalized;
  const [updated] = await sql`
    UPDATE products
    SET
      name = ${product.name},
      category = ${product.category},
      price = ${product.price},
      type = ${product.type},
      description = ${product.description || null},
      sizes_json = ${JSON.stringify(product.sizes)}::jsonb,
      ingredients_json = ${JSON.stringify(product.ingredients)}::jsonb,
      is_available = ${product.is_available}
    WHERE id = ${id}
    RETURNING id, name, category, price, type, description, sizes_json, ingredients_json, is_available, created_at
  `;

  if (!updated) {
    return jsonResponse(404, { ok: false, error: "Product not found" });
  }

  return jsonResponse(200, {
    ok: true,
    product: mapDbProduct(updated)
  });
}

async function deleteProduct(event, sql) {
  const id = parseProductId(event);

  if (!id) {
    return jsonResponse(400, { ok: false, error: "Valid product id is required" });
  }

  const [deleted] = await sql`
    DELETE FROM products
    WHERE id = ${id}
    RETURNING id
  `;

  if (!deleted) {
    return jsonResponse(404, { ok: false, error: "Product not found" });
  }

  return jsonResponse(200, { ok: true, deleted_id: id });
}

exports.handler = async (event) => {
  if (!isAuthorized(event)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized" });
  }

  try {
    const sql = getSql();

    if (event.httpMethod === "GET") {
      return await listProducts(sql);
    }

    if (event.httpMethod === "POST") {
      return await createProduct(event, sql);
    }

    if (event.httpMethod === "DELETE") {
      return await deleteProduct(event, sql);
    }

    if (event.httpMethod === "PUT") {
      return await updateProductAvailability(event, sql);
    }

    if (event.httpMethod === "PATCH") {
      return await updateProduct(event, sql);
    }

    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  } catch (error) {
    console.error("admin-products error", error);
    return jsonResponse(500, { ok: false, error: "Failed to manage products" });
  }
};
