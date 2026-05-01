// prueba.js
// Uso:
//   1) npm i pg
//   2) node prueba.js "postgresql://USER:PASS@HOST/DB?sslmode=require"
//   o editá DB_URL abajo y corré: node prueba.js

const { Client } = require("pg");

const DB_URL = process.argv[2] || ""; // <- opcional: pegá acá si no querés pasar por argumento

function maskUrl(url) {
  try {
    const u = new URL(url);
    if (u.password) u.password = "****";
    return u.toString();
  } catch {
    return "(url invalida)";
  }
}

async function main() {
  const connectionString = DB_URL.trim();

  if (!connectionString) {
    console.error("Falta la URL. Ejemplo:");
    console.error('node prueba.js "postgresql://.../comidarapida?sslmode=require"');
    process.exit(1);
  }

  console.log("Probando conexión a:", maskUrl(connectionString));

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }, // Neon/Netlify suele requerir SSL
    connectionTimeoutMillis: 10000,
    statement_timeout: 10000
  });

  try {
    await client.connect();

    const r = await client.query(`
      SELECT
        current_user AS user,
        current_database() AS db,
        NOW() AS server_time,
        version() AS pg_version
    `);

    const row = r.rows[0];
    console.log("✅ Conexión OK");
    console.log("Usuario:", row.user);
    console.log("Base:", row.db);
    console.log("Hora servidor:", row.server_time);
    console.log("Postgres:", row.pg_version.split(" ").slice(0, 2).join(" "));
  } catch (err) {
    console.error("❌ Error de conexión/query");
    console.error("Código:", err.code || "(sin code)");
    console.error("Mensaje:", err.message);

    // pistas rápidas
    if (String(err.message).toLowerCase().includes("password authentication failed")) {
      console.error("Pista: usuario/clave incorrectos en la URL.");
    } else if (String(err.message).toLowerCase().includes("does not exist")) {
      console.error("Pista: nombre de base incorrecto en la URL.");
    } else if (String(err.message).toLowerCase().includes("timeout")) {
      console.error("Pista: problema de red/firewall o host incorrecto.");
    }
    process.exit(2);
  } finally {
    try {
      await client.end();
    } catch {}
  }
}

main();
