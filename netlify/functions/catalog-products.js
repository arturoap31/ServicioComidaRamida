const { getSql } = require("./_lib/db");
const { jsonResponse } = require("./_lib/http");
const { mapDbProduct, toCatalogByCategory } = require("./_lib/catalog");

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, name, category, price, type, description, sizes_json, ingredients_json, is_available, created_at
      FROM products
      ORDER BY created_at DESC, id DESC
    `;
    const products = rows.map(mapDbProduct);

    return jsonResponse(200, {
      ok: true,
      products,
      catalog_by_category: toCatalogByCategory(products)
    });
  } catch (error) {
    console.error("catalog-products error", error);
    return jsonResponse(500, { ok: false, error: "Failed to load catalog" });
  }
};
