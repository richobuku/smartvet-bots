const { google } = require("googleapis");

/**
 * Creates a new Google Doc inside `parentFolderId`, writes `bodyText` into it,
 * and shares it with `shareEmail` (triggering a Gmail notification email).
 *
 * IMPORTANT: parentFolderId must be a folder that a real Google account (you)
 * owns and has shared with the service account as Editor. Service accounts
 * have no storage quota of their own — creating the file directly inside a
 * folder you own routes it against your quota instead and avoids the
 * "Service Accounts do not have storage quota" error. See README.
 */
async function createAndShareDigestDoc(auth, { parentFolderId, shareEmail, title, bodyText }) {
  const drive = google.drive({ version: "v3", auth });
  const docs = google.docs({ version: "v1", auth });

  // 1. Create the Doc directly inside the shared parent folder.
  const file = await drive.files.create({
    requestBody: {
      name: title,
      mimeType: "application/vnd.google-apps.document",
      parents: [parentFolderId],
    },
    fields: "id",
  });
  const docId = file.data.id;

  // 2. Write the digest text into the new (empty) doc.
  await docs.documents.batchUpdate({
    documentId: docId,
    requestBody: {
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: bodyText,
          },
        },
      ],
    },
  });

  // 3. Explicitly share with your Gmail address so you get a notification
  //    email, even though folder-level access would already cover you.
  await drive.permissions.create({
    fileId: docId,
    sendNotificationEmail: true,
    requestBody: {
      type: "user",
      role: "writer",
      emailAddress: shareEmail,
    },
    emailMessage: `New AI + veterinary care digest is ready: ${title}`,
  });

  return docId;
}

module.exports = { createAndShareDigestDoc };
