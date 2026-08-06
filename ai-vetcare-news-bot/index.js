const { getAuth } = require("./lib/googleAuth");
const { researchDigest } = require("./lib/newsResearch");
const { createAndShareDigestDoc } = require("./lib/docCreator");

async function main() {
  const parentFolderId = requireEnv("PARENT_FOLDER_ID");
  const shareEmail = requireEnv("SHARE_EMAIL");

  console.log("Authenticating with Google...");
  const authClient = await getAuth().getClient();

  console.log("Researching AI + veterinary care news via Claude web search...");
  const digestText = await researchDigest();

  const dateLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Africa/Kampala",
  });
  const title = `AI & Veterinary Care Digest — ${dateLabel}`;

  console.log("Creating and sharing Google Doc...");
  const docId = await createAndShareDigestDoc(authClient, {
    parentFolderId,
    shareEmail,
    title,
    bodyText: digestText,
  });

  console.log(`Done. Doc created and shared: https://docs.google.com/document/d/${docId}/edit`);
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
