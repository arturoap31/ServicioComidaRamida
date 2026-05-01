const { getSql } = require("./_lib/db");
const { jsonResponse, parseJsonBody } = require("./_lib/http");
const { readBearerToken, verifyToken } = require("./_lib/auth");

const ALLOWED_STATUSES = new Set(["nuevo", "en_preparacion", "listo", "entregado", "pagado", "cancelado"]);
const ORDER_PROGRESS_FLOW = ["nuevo", "en_preparacion", "listo", "entregado", "pagado"];

function isValidStatusTransition(currentStatus, nextStatus) {
  if (currentStatus === nextStatus) {
    return true;
  }

  if (currentStatus === "cancelado" || currentStatus === "pagado") {
    return false;
  }

  if (nextStatus === "cancelado") {
    return true;
  }

  if (nextStatus === "pagado" && currentStatus === "entregado") {
    return true;
  }

  const currentFlowIndex = ORDER_PROGRESS_FLOW.indexOf(currentStatus);
  const nextFlowIndex = ORDER_PROGRESS_FLOW.indexOf(nextStatus);

  if (currentFlowIndex === -1 || nextFlowIndex === -1) {
    return false;
  }

  return nextFlowIndex >= currentFlowIndex;
}

function isAuthorized(event) {
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = readBearerToken(event);

  if (!secret || !token) {
    return false;
  }

  return Boolean(verifyToken(token, secret));
}

function getLimit(event) {
  const raw = Number(event.queryStringParameters?.limit || 30);

  if (!Number.isFinite(raw)) {
    return 30;
  }

  return Math.min(Math.max(Math.floor(raw), 1), 200);
}

function normalizeLegacyStatus(status) {
  const normalized = String(status || "").trim();

  if (normalized === "attempted" || normalized === "popup_blocked") {
    return "nuevo";
  }

  if (ALLOWED_STATUSES.has(normalized)) {
    return normalized;
  }

  return "nuevo";
}

async function listOrders(event, sql) {
  const limit = getLimit(event);
  const rows = await sql`
    SELECT
      id,
      session_id,
      order_code,
      order_payload_json,
      customer_name,
      customer_phone,
      total_amount,
      whatsapp_url,
      status,
      created_at
    FROM orders
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;

  return jsonResponse(200, {
    ok: true,
    orders: rows.map((row) => ({
      id: row.id,
      session_id: row.session_id,
      order_code: row.order_code,
      order_payload: row.order_payload_json,
      customer_name: row.customer_name,
      customer_phone: row.customer_phone || row.order_payload_json?.customer_phone || null,
      total_amount: Number(row.total_amount || 0),
      whatsapp_url: row.whatsapp_url,
      status: normalizeLegacyStatus(row.status),
      created_at: row.created_at
    }))
  });
}

async function updateOrderStatus(event, sql) {
  const body = parseJsonBody(event);

  if (!body) {
    return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
  }

  const id = Number(body.id);
  const nextStatus = String(body.status || "").trim();

  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse(400, { ok: false, error: "Valid order id is required" });
  }

  if (!ALLOWED_STATUSES.has(nextStatus)) {
    return jsonResponse(400, { ok: false, error: "Invalid status" });
  }

  const [order] = await sql`
    SELECT id, status
    FROM orders
    WHERE id = ${id}
  `;

  if (!order) {
    return jsonResponse(404, { ok: false, error: "Order not found" });
  }

  const currentStatus = normalizeLegacyStatus(order.status);

  if (!isValidStatusTransition(currentStatus, nextStatus)) {
    return jsonResponse(400, {
      ok: false,
      error: "Invalid status transition",
      details: [`${currentStatus} -> ${nextStatus} not allowed`]
    });
  }

  if (currentStatus === nextStatus) {
    return jsonResponse(200, { ok: true, id, status: currentStatus, unchanged: true });
  }

  await sql`
    UPDATE orders
    SET status = ${nextStatus}
    WHERE id = ${id}
  `;

  return jsonResponse(200, { ok: true, id, status: nextStatus });
}

exports.handler = async (event) => {
  if (!isAuthorized(event)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized" });
  }

  try {
    const sql = getSql();

    if (event.httpMethod === "GET") {
      return await listOrders(event, sql);
    }

    if (event.httpMethod === "PUT") {
      return await updateOrderStatus(event, sql);
    }

    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  } catch (error) {
    console.error("admin-orders error", error);
    return jsonResponse(500, { ok: false, error: "Failed to manage orders" });
  }
};
