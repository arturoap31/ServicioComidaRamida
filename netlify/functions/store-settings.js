const { getSql } = require("./_lib/db");
const { jsonResponse } = require("./_lib/http");

const DEFAULT_CLOSED_MESSAGE = "Estamos cerrados por el momento. Vuelve en un rato.";

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  try {
    const sql = getSql();
    const [row] = await sql`
      SELECT store_open, store_closed_message, updated_at
      FROM store_settings
      WHERE id = 1
    `;

    return jsonResponse(200, {
      ok: true,
      settings: {
        store_open: row ? Boolean(row.store_open) : true,
        store_closed_message: row?.store_closed_message || DEFAULT_CLOSED_MESSAGE,
        updated_at: row?.updated_at || null
      }
    });
  } catch (error) {
    console.error("store-settings error", error);
    return jsonResponse(500, { ok: false, error: "Failed to load store settings" });
  }
};
