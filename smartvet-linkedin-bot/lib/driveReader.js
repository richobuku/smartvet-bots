const { google } = require("googleapis");

const GOOGLE_DOC_MIME = "application/vnd.google-apps.document";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const TEXTY_MIMES = new Set([
  "text/plain",
  "text/markdown",
  "application/rtf",
]);

/**
 * Lists files updated in the last `recencyDays` days inside `folderId`,
 * and one level into its subfolders (so it also catches files dropped
 * into e.g. a "LinkedIn Campaign" subfolder). Returns [{name, text}].
 */
async function getRecentUpdates(auth, folderId, recencyDays = 4) {
  const drive = google.drive({ version: "v3", auth });
  const sinceIso = new Date(
    Date.now() - recencyDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const folderIds = [folderId, ...(await listSubfolderIds(drive, folderId))];

  const results = [];
  for (const fid of folderIds) {
    const res = await drive.files.list({
      q: `'${fid}' in parents and trashed = false and modifiedTime > '${sinceIso}'`,
      fields: "files(id, name, mimeType, modifiedTime)",
      orderBy: "modifiedTime desc",
      pageSize: 25,
    });
    for (const file of res.data.files || []) {
      if (file.mimeType === FOLDER_MIME) continue;
      const text = await extractText(drive, file);
      if (text) {
        results.push({ name: file.name, modifiedTime: file.modifiedTime, text });
      }
    }
  }
  return results;
}

async function listSubfolderIds(drive, folderId) {
  const res = await drive.files.list({
    q: `'${folderId}' in parents and mimeType = '${FOLDER_MIME}' and trashed = false`,
    fields: "files(id)",
    pageSize: 20,
  });
  return (res.data.files || []).map((f) => f.id);
}

async function extractText(drive, file) {
  try {
    if (file.mimeType === GOOGLE_DOC_MIME) {
      const res = await drive.files.export(
        { fileId: file.id, mimeType: "text/plain" },
        { responseType: "text" }
      );
      return truncate(res.data, 4000);
    }
    if (TEXTY_MIMES.has(file.mimeType)) {
      const res = await drive.files.get(
        { fileId: file.id, alt: "media" },
        { responseType: "text" }
      );
      return truncate(res.data, 4000);
    }
    // Other types (sheets, slides, images, pdfs): note the filename only,
    // so the model at least knows it exists without us parsing it.
    return `[File "${file.name}" was updated but its content type (${file.mimeType}) isn't parsed by this bot.]`;
  } catch (err) {
    console.error(`Could not read ${file.name}:`, err.message);
    return null;
  }
}

function truncate(text, maxChars) {
  if (!text) return text;
  return text.length > maxChars ? text.slice(0, maxChars) + "\n[...truncated]" : text;
}

module.exports = { getRecentUpdates };
