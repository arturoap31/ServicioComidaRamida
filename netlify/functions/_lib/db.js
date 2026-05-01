const { neon } = require("@netlify/neon");

let sqlClient;

function normalizeDbUrl(rawUrl) {
  if (typeof rawUrl !== "string") {
    return "";
  }

  const trimmedUrl = rawUrl.trim();

  if (!trimmedUrl) {
    return "";
  }

  const hasDoubleQuotes = trimmedUrl.startsWith('"') && trimmedUrl.endsWith('"');
  const hasSingleQuotes = trimmedUrl.startsWith("'") && trimmedUrl.endsWith("'");

  if (hasDoubleQuotes || hasSingleQuotes) {
    return trimmedUrl.slice(1, -1).trim();
  }

  return trimmedUrl;
}

function resolveDbUrl() {
  const rawDbUrl =
    process.env.NETLIFY_DATABASE_URL ||
    process.env.NETLIFY_DATABASE_URL_UNPOOLED ||
    process.env.DATABASE_URL;

  const dbUrl = normalizeDbUrl(rawDbUrl);

  if (!dbUrl) {
    throw new Error(
      "Database URL is missing. Set NETLIFY_DATABASE_URL, NETLIFY_DATABASE_URL_UNPOOLED, or DATABASE_URL."
    );
  }

  return dbUrl;
}

function getSql() {
  if (!sqlClient) {
    sqlClient = neon(resolveDbUrl());
  }

  return sqlClient;
}

module.exports = {
  getSql
};
