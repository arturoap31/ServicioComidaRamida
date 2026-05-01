const crypto = require("node:crypto");
const { getSql } = require("./_lib/db");
const { jsonResponse, parseJsonBody, getHeader } = require("./_lib/http");

const ORDER_STATUS_NEW = "nuevo";
const ALLOWED_ORDER_STATUS = new Set(["nuevo", "en_preparacion", "listo", "entregado", "pagado", "cancelado"]);

function normalizePhoneNumber(value) {
  return String(value || "")
    .replace(/[^\d+]/g, "")
    .replace(/(?!^)\+/g, "");
}

function isValidPhoneNumber(value) {
  const normalized = normalizePhoneNumber(value);
  const digitsOnly = normalized.replace(/\D/g, "");
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
}

function createOrderCode() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `PL-${y}${m}${d}-${randomPart}`;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  const body = parseJsonBody(event);

  if (!body) {
    return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
  }

  const sessionId = String(body.session_id || "").trim();
  const orderPayload = body.order_payload && typeof body.order_payload === "object" ? body.order_payload : null;
  const totalAmount = Number(body.total_amount);
  const whatsappUrl = typeof body.whatsapp_url === "string" ? body.whatsapp_url : "";
  const requestedStatus = typeof body.status === "string" ? body.status.trim() : "";
  const status = ALLOWED_ORDER_STATUS.has(requestedStatus) ? requestedStatus : ORDER_STATUS_NEW;
  const customerName = String(body.customer_name || orderPayload?.customer_name || "").trim();
  const customerPhone = normalizePhoneNumber(body.customer_phone || orderPayload?.customer_phone || "");
  const userAgent = getHeader(event, "user-agent") || null;

  if (!sessionId || sessionId.length > 120) {
    return jsonResponse(400, { ok: false, error: "session_id is required" });
  }

  if (!orderPayload) {
    return jsonResponse(400, { ok: false, error: "order_payload is required" });
  }

  if (!Number.isFinite(totalAmount) || totalAmount < 0) {
    return jsonResponse(400, { ok: false, error: "total_amount must be valid" });
  }

  if (!customerName || customerName.length > 120) {
    return jsonResponse(400, { ok: false, error: "customer_name is required" });
  }

  if (!isValidPhoneNumber(customerPhone)) {
    return jsonResponse(400, { ok: false, error: "customer_phone is required" });
  }

  try {
    const sql = getSql();
    const orderPayloadWithCustomer = {
      ...orderPayload,
      customer_name: customerName,
      customer_phone: customerPhone
    };

    const [storeSettings] = await sql`
      SELECT store_open, store_closed_message
      FROM store_settings
      WHERE id = 1
    `;

    if (storeSettings && storeSettings.store_open === false) {
      return jsonResponse(409, {
        ok: false,
        error: "Store is closed",
        message: storeSettings.store_closed_message || "Estamos cerrados por el momento."
      });
    }

    const orderCode = createOrderCode();

    await sql`
      INSERT INTO sessions (id, user_agent, first_seen_at, last_seen_at)
      VALUES (${sessionId}, ${userAgent}, NOW(), NOW())
      ON CONFLICT (id)
      DO UPDATE SET
        user_agent = COALESCE(EXCLUDED.user_agent, sessions.user_agent),
        last_seen_at = NOW()
    `;

    await sql`
      INSERT INTO orders (session_id, order_code, order_payload_json, customer_name, customer_phone, total_amount, whatsapp_url, status, created_at)
      VALUES (
        ${sessionId},
        ${orderCode},
        ${JSON.stringify(orderPayloadWithCustomer)}::jsonb,
        ${customerName},
        ${customerPhone},
        ${totalAmount},
        ${whatsappUrl || null},
        ${status},
        NOW()
      )
    `;

    return jsonResponse(201, { ok: true, order_code: orderCode });
  } catch (error) {
    console.error("create-order error", error);
    return jsonResponse(500, { ok: false, error: "Failed to create order" });
  }
};
