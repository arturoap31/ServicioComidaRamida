const { getSql } = require("./_lib/db");
const { jsonResponse, parseJsonBody, getHeader } = require("./_lib/http");

const EVENT_TYPES = new Set(["visit", "product_select", "add_to_cart", "checkout_click"]);

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  const body = parseJsonBody(event);

  if (!body) {
    return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
  }

  const sessionId = String(body.session_id || "").trim();
  const eventType = String(body.event_type || "").trim();
  const payload = body.payload && typeof body.payload === "object" ? body.payload : {};
  const userAgent = getHeader(event, "user-agent") || null;

  if (!sessionId || sessionId.length > 120) {
    return jsonResponse(400, { ok: false, error: "session_id is required" });
  }

  if (!eventType || !EVENT_TYPES.has(eventType)) {
    return jsonResponse(400, { ok: false, error: "Unsupported event_type" });
  }

  try {
    const sql = getSql();

    await sql`
      INSERT INTO sessions (id, user_agent, first_seen_at, last_seen_at)
      VALUES (${sessionId}, ${userAgent}, NOW(), NOW())
      ON CONFLICT (id)
      DO UPDATE SET
        user_agent = COALESCE(EXCLUDED.user_agent, sessions.user_agent),
        last_seen_at = NOW()
    `;

    await sql`
      INSERT INTO events (session_id, event_type, payload_json, created_at)
      VALUES (${sessionId}, ${eventType}, ${JSON.stringify(payload)}::jsonb, NOW())
    `;

    return jsonResponse(200, { ok: true });
  } catch (error) {
    console.error("track-event error", error);
    return jsonResponse(500, { ok: false, error: "Failed to track event" });
  }
};
