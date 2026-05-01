const { getSql } = require("./_lib/db");
const { jsonResponse } = require("./_lib/http");
const { readBearerToken, verifyToken } = require("./_lib/auth");

function isAuthorized(event) {
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = readBearerToken(event);

  if (!secret || !token) {
    return false;
  }

  return Boolean(verifyToken(token, secret));
}

function getWindowMinutes(event) {
  const defaultMinutes = Number(process.env.ABANDONMENT_WINDOW_MINUTES) || 30;
  const value = Number(event.queryStringParameters?.window_minutes || defaultMinutes);

  if (!Number.isFinite(value)) {
    return 30;
  }

  return Math.min(Math.max(Math.floor(value), 5), 24 * 60);
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  if (!isAuthorized(event)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized" });
  }

  const windowMinutes = getWindowMinutes(event);

  try {
    const sql = getSql();

    const [visitsRow] = await sql`
      SELECT COUNT(DISTINCT session_id)::INT AS value
      FROM events
      WHERE event_type = 'visit'
    `;

    const [productSelectRow] = await sql`
      SELECT COUNT(*)::INT AS value
      FROM events
      WHERE event_type = 'product_select'
    `;

    const [addToCartRow] = await sql`
      SELECT COUNT(*)::INT AS value
      FROM events
      WHERE event_type = 'add_to_cart'
    `;

    const [checkoutClickRow] = await sql`
      SELECT COUNT(*)::INT AS value
      FROM events
      WHERE event_type = 'checkout_click'
    `;

    const [ordersRow] = await sql`
      SELECT COUNT(*)::INT AS value
      FROM orders
    `;

    const [abandonedRow] = await sql`
      WITH latest_add AS (
        SELECT session_id, MAX(created_at) AS last_add_at
        FROM events
        WHERE event_type = 'add_to_cart'
        GROUP BY session_id
      )
      SELECT COUNT(*)::INT AS value
      FROM latest_add la
      WHERE la.last_add_at < NOW() - make_interval(mins => ${windowMinutes})
        AND NOT EXISTS (
          SELECT 1
          FROM events e2
          WHERE e2.session_id = la.session_id
            AND e2.event_type = 'checkout_click'
            AND e2.created_at > la.last_add_at
        )
        AND NOT EXISTS (
          SELECT 1
          FROM orders o
          WHERE o.session_id = la.session_id
            AND o.created_at > la.last_add_at
        )
    `;

    const visits = Number(visitsRow?.value || 0);
    const orders = Number(ordersRow?.value || 0);
    const conversionRate = visits > 0 ? Number(((orders / visits) * 100).toFixed(2)) : 0;

    return jsonResponse(200, {
      ok: true,
      window_minutes: windowMinutes,
      metrics: {
        visits,
        product_select_events: Number(productSelectRow?.value || 0),
        add_to_cart_events: Number(addToCartRow?.value || 0),
        checkout_click_events: Number(checkoutClickRow?.value || 0),
        orders,
        abandoned_sessions: Number(abandonedRow?.value || 0),
        conversion_rate: conversionRate
      }
    });
  } catch (error) {
    console.error("admin-metrics error", error);
    return jsonResponse(500, { ok: false, error: "Failed to load metrics" });
  }
};
