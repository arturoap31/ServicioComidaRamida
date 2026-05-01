const { getSql } = require("./_lib/db");
const { jsonResponse, parseJsonBody } = require("./_lib/http");
const { isAuthorized } = require("./_lib/admin");

const DEFAULT_CLOSED_MESSAGE = "Estamos cerrados por el momento. Vuelve en un rato.";

async function ensureSettingsRow(sql) {
  await sql`
    INSERT INTO store_settings (id, store_open, store_closed_message, updated_at)
    VALUES (1, TRUE, ${DEFAULT_CLOSED_MESSAGE}, NOW())
    ON CONFLICT (id) DO NOTHING
  `;
}

async function readSettings(sql) {
  await ensureSettingsRow(sql);

  const [row] = await sql`
    SELECT store_open, store_closed_message, updated_at
    FROM store_settings
    WHERE id = 1
  `;

  return {
    store_open: row ? Boolean(row.store_open) : true,
    store_closed_message: row?.store_closed_message || DEFAULT_CLOSED_MESSAGE,
    updated_at: row?.updated_at || null
  };
}

function normalizeSettingsInput(body) {
  const errors = [];

  if (typeof body?.store_open !== "boolean") {
    errors.push("store_open must be boolean");
  }

  const message = String(body?.store_closed_message || "").trim();

  if (!message || message.length > 240) {
    errors.push("store_closed_message must be between 1 and 240 characters");
  }

  return {
    errors,
    payload: {
      store_open: Boolean(body?.store_open),
      store_closed_message: message
    }
  };
}

exports.handler = async (event) => {
  if (!isAuthorized(event)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized" });
  }

  try {
    const sql = getSql();

    if (event.httpMethod === "GET") {
      return jsonResponse(200, {
        ok: true,
        settings: await readSettings(sql)
      });
    }

    if (event.httpMethod === "PUT") {
      const body = parseJsonBody(event);

      if (!body) {
        return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
      }

      const normalized = normalizeSettingsInput(body);

      if (normalized.errors.length) {
        return jsonResponse(400, {
          ok: false,
          error: "Invalid settings payload",
          details: normalized.errors
        });
      }

      await ensureSettingsRow(sql);

      await sql`
        UPDATE store_settings
        SET store_open = ${normalized.payload.store_open},
            store_closed_message = ${normalized.payload.store_closed_message},
            updated_at = NOW()
        WHERE id = 1
      `;

      return jsonResponse(200, {
        ok: true,
        settings: await readSettings(sql)
      });
    }

    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  } catch (error) {
    console.error("admin-store-settings error", error);
    return jsonResponse(500, { ok: false, error: "Failed to manage store settings" });
  }
};
