const { getSql } = require("./_lib/db");
const { jsonResponse, getHeader } = require("./_lib/http");
const { readBearerToken, verifyToken } = require("./_lib/auth");

function canRunInit(event) {
  const initKey = process.env.DB_INIT_KEY;
  const requestInitKey = getHeader(event, "x-init-key");

  if (initKey && requestInitKey && requestInitKey === initKey) {
    return true;
  }

  const secret = process.env.ADMIN_JWT_SECRET;
  const token = readBearerToken(event);

  if (!secret || !token) {
    return false;
  }

  return Boolean(verifyToken(token, secret));
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  if (!canRunInit(event)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized" });
  }

  try {
    const sql = getSql();

    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        user_agent TEXT,
        first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS events (
        id BIGSERIAL PRIMARY KEY,
        session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
        event_type TEXT NOT NULL,
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id BIGSERIAL PRIMARY KEY,
        session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
        order_code TEXT NOT NULL UNIQUE,
        order_payload_json JSONB NOT NULL,
        customer_name TEXT,
        customer_phone TEXT,
        total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        whatsapp_url TEXT,
        status TEXT NOT NULL DEFAULT 'nuevo',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id BIGSERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
        type TEXT NOT NULL,
        description TEXT,
        sizes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        ingredients_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        is_available BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      ALTER TABLE products
      ADD COLUMN IF NOT EXISTS is_available BOOLEAN NOT NULL DEFAULT TRUE
    `;

    await sql`
      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS customer_name TEXT
    `;

    await sql`
      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS customer_phone TEXT
    `;

    await sql`
      UPDATE orders
      SET customer_phone = NULLIF(TRIM(order_payload_json ->> 'customer_phone'), '')
      WHERE (customer_phone IS NULL OR TRIM(customer_phone) = '')
        AND jsonb_typeof(order_payload_json) = 'object'
    `;

    await sql`
      ALTER TABLE orders
      ALTER COLUMN status SET DEFAULT 'nuevo'
    `;

    await sql`
      UPDATE orders
      SET status = 'nuevo'
      WHERE status IN ('attempted', 'popup_blocked')
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS store_settings (
        id SMALLINT PRIMARY KEY,
        store_open BOOLEAN NOT NULL DEFAULT TRUE,
        store_closed_message TEXT NOT NULL DEFAULT 'Estamos cerrados por el momento. Vuelve en un rato.',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      INSERT INTO store_settings (id, store_open, store_closed_message, updated_at)
      VALUES (1, TRUE, 'Estamos cerrados por el momento. Vuelve en un rato.', NOW())
      ON CONFLICT (id) DO NOTHING
    `;

    await sql`CREATE INDEX IF NOT EXISTS idx_events_session_id ON events(session_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_events_event_type ON events(event_type)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at DESC)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_orders_session_id ON orders(session_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC)`;

    return jsonResponse(200, { ok: true, message: "Schema initialized" });
  } catch (error) {
    console.error("db-init error", error);
    return jsonResponse(500, { ok: false, error: "Failed to initialize schema" });
  }
};
