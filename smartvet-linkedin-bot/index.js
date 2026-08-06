const { getAuth } = require("./lib/googleAuth");
const { getRecentUpdates } = require("./lib/driveReader");
const { draftLinkedInPost } = require("./lib/claudeDraft");
const { getRecentDraftsText, prependDraft } = require("./lib/docsWriter");

async function main() {
  const sourceFolderId = requireEnv("SOURCE_FOLDER_ID"); // SmartVet Africa Drive folder
  const outputDocId = requireEnv("OUTPUT_DOC_ID"); // Google Doc drafts get written to
  const recencyDays = Number(process.env.RECENCY_DAYS || 4);

  console.log("Authenticating with Google...");
  const authClient = await getAuth().getClient();

  console.log(`Scanning for updates in the last ${recencyDays} day(s)...`);
  const updates = await getRecentUpdates(authClient, sourceFolderId, recencyDays);
  console.log(`Found ${updates.length} updated file(s).`);

  console.log("Reading recent drafts to avoid repetition...");
  const recentDraftsText = await getRecentDraftsText(authClient, outputDocId);

  console.log("Drafting LinkedIn post with Claude...");
  const draft = await draftLinkedInPost(updates, recentDraftsText);

  console.log("Writing draft to Google Doc...");
  await prependDraft(authClient, outputDocId, draft);

  console.log("Done. Draft added to the top of the doc.");
}

function requireEnv(name) {
  const val = process.env[name];
  if (!val) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return val;
}

main().catch((err) => {
  console.error("Bot run failed:", err);
  process.exit(1);
});
