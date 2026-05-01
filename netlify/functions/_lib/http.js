function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    },
    body: JSON.stringify(body)
  };
}

function getHeader(event, headerName) {
  const headers = event.headers || {};
  return headers[headerName] || headers[headerName.toLowerCase()] || "";
}

function parseJsonBody(event) {
  if (!event.body) {
    return {};
  }

  try {
    return JSON.parse(event.body);
  } catch {
    return null;
  }
}

module.exports = {
  jsonResponse,
  getHeader,
  parseJsonBody
};
