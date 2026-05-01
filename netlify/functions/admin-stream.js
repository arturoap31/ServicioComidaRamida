const { getSql } = require("./_lib/db");
const { isAuthorized } = require("./_lib/admin");

const DEFAULT_WAIT_MS = 7000;
const MIN_WAIT_MS = 0;
const MAX_WAIT_MS = 9000;
const POLL_INTERVAL_MS = 1200;
const MAX_NEW_ORDERS = 25;

function clampNumber(value, min, max, fallback) {
  const numeric = Number(value);

  if (!Number.isFinite(numeric)) {
    return fallback;
  }

  return Math.min(Math.max(Math.floor(numeric), min), max);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildSseEvent(eventName, payload) {
  const data = JSON.stringify(payload);
  return `event: ${eventName}\ndata: ${data}\n\n`;
}

function buildStreamBody({ latestOrderId, newOrders }) {
  const nowIso = new Date().toISOString();
  const events = [
    "retry: 2000\n",
    buildSseEvent("session", {
      mode: "hybrid-long-poll",
      connected_at: nowIso,
      recommended_retry_ms: 2000
    })
  ];

  if (Array.isArray(newOrders) && newOrders.length) {
    events.push(
      buildSseEvent("new-orders", {
        count: newOrders.length,
        latest_order_id: latestOrderId,
        orders: newOrders
      })
    );
  }

  events.push(
    buildSseEvent("heartbeat", {
      timestamp: nowIso,
      latest_order_id: latestOrderId
    })
  );

  return events.join("");
}

function toClientOrder(row) {
  return {
    id: row.id,
    order_code: row.order_code,
    customer_name: row.customer_name || row.order_payload_json?.customer_name || "",
    customer_phone: row.customer_phone || row.order_payload_json?.customer_phone || "",
    total_amount: Number(row.total_amount || 0),
    status: String(row.status || "nuevo"),
    created_at: row.created_at
  };
}

async function readLatestOrderId(sql) {
  const [row] = await sql`
    SELECT COALESCE(MAX(id), 0) AS latest_id
    FROM orders
  `;

  return Number(row?.latest_id || 0);
}

async function readOrdersAfterCursor(sql, cursorId) {
  if (!Number.isInteger(cursorId) || cursorId < 0) {
    return [];
  }

  const rows = await sql`
    SELECT
      id,
      order_code,
      order_payload_json,
      customer_name,
      customer_phone,
      total_amount,
      status,
      created_at
    FROM orders
    WHERE id > ${cursorId}
    ORDER BY id ASC
    LIMIT ${MAX_NEW_ORDERS}
  `;

  return rows.map(toClientOrder);
}

async function findNewOrders(sql, cursorId, waitMs) {
  const deadline = Date.now() + waitMs;

  while (true) {
    const latestOrderId = await readLatestOrderId(sql);

    if (latestOrderId > cursorId) {
      const newOrders = await readOrdersAfterCursor(sql, cursorId);
      return { latestOrderId, newOrders };
    }

    if (Date.now() >= deadline) {
      return { latestOrderId, newOrders: [] };
    }

    await sleep(POLL_INTERVAL_MS);
  }
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({ ok: false, error: "Method not allowed" })
    };
  }

  if (!isAuthorized(event)) {
    return {
      statusCode: 401,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({ ok: false, error: "Unauthorized" })
    };
  }

  const cursorId = clampNumber(event.queryStringParameters?.cursor, 0, Number.MAX_SAFE_INTEGER, 0);
  const waitMs = clampNumber(event.queryStringParameters?.wait_ms, MIN_WAIT_MS, MAX_WAIT_MS, DEFAULT_WAIT_MS);

  try {
    const sql = getSql();
    const { latestOrderId, newOrders } = await findNewOrders(sql, cursorId, waitMs);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-store, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no"
      },
      body: buildStreamBody({ latestOrderId, newOrders })
    };
  } catch (error) {
    console.error("admin-stream error", error);

    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({ ok: false, error: "Failed to stream admin updates" })
    };
  }
};
