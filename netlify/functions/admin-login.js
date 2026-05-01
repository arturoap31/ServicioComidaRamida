const { jsonResponse, parseJsonBody } = require("./_lib/http");
const { hashPasswordSha256, safeEqual, issueAdminToken } = require("./_lib/auth");

const TOKEN_TTL_SECONDS = 8 * 60 * 60;
const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/i;

function normalizeString(value) {
  const trimmed = String(value || "").trim();

  if (!trimmed) {
    return "";
  }

  const firstChar = trimmed[0];
  const lastChar = trimmed[trimmed.length - 1];
  const hasMatchingQuotes =
    (firstChar === '"' && lastChar === '"') || (firstChar === "'" && lastChar === "'");

  return hasMatchingQuotes ? trimmed.slice(1, -1).trim() : trimmed;
}

function normalizeHash(value) {
  return normalizeString(value).toLowerCase();
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  const usernameExpected = normalizeString(process.env.ADMIN_USERNAME);
  const passwordHashExpected = normalizeString(process.env.ADMIN_PASSWORD_HASH);
  const jwtSecret = normalizeString(process.env.ADMIN_JWT_SECRET);

  if (!usernameExpected || !passwordHashExpected || !jwtSecret) {
    return jsonResponse(500, { ok: false, error: "Admin environment variables are missing" });
  }

  const body = parseJsonBody(event);

  if (!body) {
    return jsonResponse(400, { ok: false, error: "Invalid JSON body" });
  }

  const username = normalizeString(body.username);
  const password = normalizeString(body.password);
  const passwordHash = normalizeHash(hashPasswordSha256(password));
  const passwordExpected = normalizeHash(passwordHashExpected);

  const usernameValid = safeEqual(username, usernameExpected);
  const passwordLooksHashed = SHA256_HEX_REGEX.test(passwordExpected);
  const passwordValid = passwordLooksHashed
    ? safeEqual(passwordHash, passwordExpected)
    : safeEqual(password, passwordHashExpected);
  const valid = usernameValid && passwordValid;

  if (!valid) {
    return jsonResponse(401, { ok: false, error: "Invalid credentials" });
  }

  const token = issueAdminToken(username, jwtSecret, TOKEN_TTL_SECONDS);
  return jsonResponse(200, {
    ok: true,
    token,
    expires_in: TOKEN_TTL_SECONDS
  });
};
