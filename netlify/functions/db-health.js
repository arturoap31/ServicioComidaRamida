const { getSql } = require("./_lib/db");
const { jsonResponse, getHeader } = require("./_lib/http");
const { isAuthorized } = require("./_lib/admin");

function canViewDbHealth(event) {
  const initKey = String(process.env.DB_INIT_KEY || "").trim();
  const requestInitKey = String(getHeader(event, "x-init-key") || "").trim();

  if (initKey && requestInitKey && requestInitKey === initKey) {
    return true;
  }

  return isAuthorized(event);
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  if (!canViewDbHealth(event)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized" });
  }

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT current_database() AS db, current_user AS user, NOW() AS server_time
    `;
    const health = rows[0] || {};

    return jsonResponse(200, {
      ok: true,
      db: health.db || null,
      user: health.user || null,
      server_time: health.server_time || null
    });
  } catch (error) {
    console.error("db-health error", error);
    return jsonResponse(500, { ok: false, error: "DB health check failed" });
  }
};
