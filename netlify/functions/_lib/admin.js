const { readBearerToken, verifyToken } = require("./auth");

function isAuthorized(event) {
  const secret = process.env.ADMIN_JWT_SECRET;
  const token = readBearerToken(event);

  if (!secret || !token) {
    return false;
  }

  return Boolean(verifyToken(token, secret));
}

module.exports = {
  isAuthorized
};
