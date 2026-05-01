const { getSql } = require("./_lib/db");
const { jsonResponse } = require("./_lib/http");
const { readBearerToken, verifyToken } = require("./_lib/auth");

const WEEKDAY_LABELS = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado"
];

function isAuthorized(event) {
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = readBearerToken(event);

  if (!secret || !token) {
    return false;
  }

  return Boolean(verifyToken(token, secret));
}

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeProductRow(row) {
  if (!row) {
    return null;
  }

  const productName = String(row.product_name || "").trim();

  if (!productName) {
    return null;
  }

  return {
    product_name: productName,
    quantity: toNumber(row.quantity, 0)
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  if (!isAuthorized(event)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized" });
  }

  try {
    const sql = getSql();

    const ordersByDayRows = await sql`
      WITH valid_orders AS (
        SELECT
          DATE(created_at AT TIME ZONE 'America/Lima') AS day,
          total_amount
        FROM orders
        WHERE COALESCE(NULLIF(TRIM(status), ''), 'nuevo') <> 'cancelado'
      )
      SELECT
        day,
        COUNT(*)::INT AS orders_count,
        COALESCE(SUM(total_amount), 0)::NUMERIC(10, 2) AS total_amount
      FROM valid_orders
      GROUP BY day
      ORDER BY day DESC
      LIMIT 45
    `;

    const [topProductRow] = await sql`
      WITH valid_orders AS (
        SELECT order_payload_json
        FROM orders
        WHERE COALESCE(NULLIF(TRIM(status), ''), 'nuevo') <> 'cancelado'
      ),
      line_items AS (
        SELECT
          TRIM(COALESCE(item ->> 'name', '')) AS product_name,
          CASE
            WHEN (item ->> 'quantity') ~ '^[0-9]+$' THEN (item ->> 'quantity')::INT
            ELSE 0
          END AS quantity
        FROM valid_orders vo
        CROSS JOIN LATERAL jsonb_array_elements(
          CASE
            WHEN jsonb_typeof(vo.order_payload_json -> 'items') = 'array' THEN vo.order_payload_json -> 'items'
            ELSE '[]'::jsonb
          END
        ) AS item
      )
      SELECT
        product_name,
        SUM(quantity)::INT AS quantity
      FROM line_items
      WHERE product_name <> ''
      GROUP BY product_name
      HAVING SUM(quantity) > 0
      ORDER BY SUM(quantity) DESC, product_name ASC
      LIMIT 1
    `;

    const [leastProductRow] = await sql`
      WITH valid_orders AS (
        SELECT order_payload_json
        FROM orders
        WHERE COALESCE(NULLIF(TRIM(status), ''), 'nuevo') <> 'cancelado'
      ),
      line_items AS (
        SELECT
          TRIM(COALESCE(item ->> 'name', '')) AS product_name,
          CASE
            WHEN (item ->> 'quantity') ~ '^[0-9]+$' THEN (item ->> 'quantity')::INT
            ELSE 0
          END AS quantity
        FROM valid_orders vo
        CROSS JOIN LATERAL jsonb_array_elements(
          CASE
            WHEN jsonb_typeof(vo.order_payload_json -> 'items') = 'array' THEN vo.order_payload_json -> 'items'
            ELSE '[]'::jsonb
          END
        ) AS item
      )
      SELECT
        product_name,
        SUM(quantity)::INT AS quantity
      FROM line_items
      WHERE product_name <> ''
      GROUP BY product_name
      HAVING SUM(quantity) > 0
      ORDER BY SUM(quantity) ASC, product_name ASC
      LIMIT 1
    `;

    const [bestWeekdayRow] = await sql`
      WITH valid_orders AS (
        SELECT
          EXTRACT(DOW FROM created_at AT TIME ZONE 'America/Lima')::INT AS weekday_index,
          total_amount
        FROM orders
        WHERE COALESCE(NULLIF(TRIM(status), ''), 'nuevo') <> 'cancelado'
      )
      SELECT
        weekday_index,
        COUNT(*)::INT AS orders_count,
        COALESCE(SUM(total_amount), 0)::NUMERIC(10, 2) AS total_amount
      FROM valid_orders
      GROUP BY weekday_index
      ORDER BY COALESCE(SUM(total_amount), 0) DESC, COUNT(*) DESC
      LIMIT 1
    `;

    const topProductByWeekdayRows = await sql`
      WITH valid_orders AS (
        SELECT
          EXTRACT(DOW FROM created_at AT TIME ZONE 'America/Lima')::INT AS weekday_index,
          order_payload_json
        FROM orders
        WHERE COALESCE(NULLIF(TRIM(status), ''), 'nuevo') <> 'cancelado'
      ),
      line_items AS (
        SELECT
          vo.weekday_index,
          TRIM(COALESCE(item ->> 'name', '')) AS product_name,
          CASE
            WHEN (item ->> 'quantity') ~ '^[0-9]+$' THEN (item ->> 'quantity')::INT
            ELSE 0
          END AS quantity
        FROM valid_orders vo
        CROSS JOIN LATERAL jsonb_array_elements(
          CASE
            WHEN jsonb_typeof(vo.order_payload_json -> 'items') = 'array' THEN vo.order_payload_json -> 'items'
            ELSE '[]'::jsonb
          END
        ) AS item
      ),
      grouped AS (
        SELECT
          weekday_index,
          product_name,
          SUM(quantity)::INT AS quantity
        FROM line_items
        WHERE product_name <> ''
        GROUP BY weekday_index, product_name
        HAVING SUM(quantity) > 0
      ),
      ranked AS (
        SELECT
          weekday_index,
          product_name,
          quantity,
          ROW_NUMBER() OVER (PARTITION BY weekday_index ORDER BY quantity DESC, product_name ASC) AS rank_position
        FROM grouped
      )
      SELECT weekday_index, product_name, quantity
      FROM ranked
      WHERE rank_position = 1
      ORDER BY weekday_index ASC
    `;

    const ordersByDay = ordersByDayRows.map((row) => ({
      day: row.day,
      orders_count: toNumber(row.orders_count, 0),
      total_amount: toNumber(row.total_amount, 0)
    }));

    const bestWeekdayIndex = toNumber(bestWeekdayRow?.weekday_index, -1);
    const bestWeekday = bestWeekdayIndex >= 0 && bestWeekdayIndex <= 6
      ? {
          weekday_index: bestWeekdayIndex,
          weekday_name: WEEKDAY_LABELS[bestWeekdayIndex],
          orders_count: toNumber(bestWeekdayRow?.orders_count, 0),
          total_amount: toNumber(bestWeekdayRow?.total_amount, 0)
        }
      : null;

    const topProductByWeekday = topProductByWeekdayRows.map((row) => {
      const weekdayIndex = toNumber(row.weekday_index, -1);
      return {
        weekday_index: weekdayIndex,
        weekday_name: WEEKDAY_LABELS[weekdayIndex] || "sin_dato",
        product_name: String(row.product_name || "").trim() || "sin_dato",
        quantity: toNumber(row.quantity, 0)
      };
    });

    return jsonResponse(200, {
      ok: true,
      reports: {
        orders_by_day: ordersByDay,
        top_product: normalizeProductRow(topProductRow),
        least_product: normalizeProductRow(leastProductRow),
        best_weekday: bestWeekday,
        top_product_by_weekday: topProductByWeekday
      }
    });
  } catch (error) {
    console.error("admin-reports error", error);
    return jsonResponse(500, { ok: false, error: "Failed to load reports" });
  }
};
