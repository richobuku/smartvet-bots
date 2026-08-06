const { google } = require("googleapis");

/**
 * Builds an authenticated Google client using a service account.
 * The key JSON is passed via env var GOOGLE_SERVICE_ACCOUNT_KEY_B64
 * (base64-encoded, so it's safe to paste into a Render env var).
 *
 * Needs full `drive` scope (not just drive.file) because this bot creates
 * a brand-new Doc each run and then sets sharing permissions on it.
 */
function getAuth() {
  const b64 = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_B64;
  if (!b64) {
    throw new Error(
      "Missing GOOGLE_SERVICE_ACCOUNT_KEY_B64 env var. See README for setup."
    );
  }
  const keyJson = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));

  return new google.auth.GoogleAuth({
    credentials: keyJson,
    scopes: [
      "https://www.googleapis.com/auth/drive",
      "https://www.googleapis.com/auth/documents",
    ],
  });
}

module.exports = { getAuth };
