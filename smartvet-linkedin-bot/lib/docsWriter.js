const { google } = require("googleapis");

/**
 * Pulls the first `maxChars` of the doc's current text, so the drafting step
 * can see recent posts and avoid repeating itself.
 */
async function getRecentDraftsText(auth, docId, maxChars = 3000) {
  const docs = google.docs({ version: "v1", auth });
  const doc = await docs.documents.get({ documentId: docId });
  const content = doc.data.body?.content || [];
  let text = "";
  for (const el of content) {
    if (text.length >= maxChars) break;
    const paragraph = el.paragraph;
    if (!paragraph) continue;
    for (const run of paragraph.elements || []) {
      if (run.textRun?.content) text += run.textRun.content;
    }
  }
  return text.slice(0, maxChars);
}

/**
 * Inserts a new dated draft at the very top of the doc (index 1, right after
 * the doc start), so the newest post is always what you see first.
 */
async function prependDraft(auth, docId, draftText) {
  const docs = google.docs({ version: "v1", auth });

  const dateLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Africa/Kampala",
  });

  const block = `Draft — ${dateLabel}\n\n${draftText}\n\n${"-".repeat(40)}\n\n`;

  await docs.documents.batchUpdate({
    documentId: docId,
    requestBody: {
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: block,
          },
        },
      ],
    },
  });
}

module.exports = { getRecentDraftsText, prependDraft };
