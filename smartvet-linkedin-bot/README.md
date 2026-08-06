# SmartVet Africa LinkedIn Bot

Runs automatically Monday / Wednesday / Friday. Each run:
1. Scans your **SmartVet Africa** Drive folder (and one level of subfolders, e.g.
   "LinkedIn Campaign") for anything updated in the last few days.
2. Sends that content to Claude, along with your brand voice ("Predict. Prevent.
   Prosper.") and your most recent drafts (so it doesn't repeat itself).
3. Writes the new draft to the **top** of a Google Doc you choose, so you always
   see the newest one first when you open it.

It never posts to LinkedIn directly — it drafts. You review, edit, and post
yourself. That's a deliberate choice: a "virtual employee" that ships to a
public channel unsupervised is a different (and riskier) thing than one that
prepares work for your review.

---

## One-time setup (about 20 minutes)

### 1. Google Cloud service account (lets the bot read Drive + write Docs)

1. Go to [console.cloud.google.com](https://console.cloud.google.com) and
   create a new project (or reuse one).
2. Enable two APIs: **Google Drive API** and **Google Docs API**
   (APIs & Services -> Enable APIs -> search each by name).
3. Create a service account: APIs & Services -> Credentials -> Create
   Credentials -> Service Account. Give it any name, e.g. `smartvet-bot`.
4. Open the service account -> Keys -> Add Key -> Create new key -> JSON.
   This downloads a `.json` file — keep it private, treat it like a password.
5. Note the service account's email address, something like
   `smartvet-bot@your-project.iam.gserviceaccount.com`.

### 2. Share your Drive folder and output Doc with the service account

1. In Google Drive, right-click your **SmartVet Africa** project folder ->
   Share -> paste the service account email -> give it **Viewer** access.
2. Create (or pick) a Google Doc that will hold the drafts -> Share -> paste
   the same service account email -> give it **Editor** access.
3. Copy both IDs from their URLs:
   - Folder: `drive.google.com/drive/folders/<FOLDER_ID>`
   - Doc: `docs.google.com/document/d/<DOC_ID>/edit`

### 3. Anthropic API key

Get one at [console.anthropic.com](https://console.anthropic.com) -> API Keys.
(This is separate from your claude.ai subscription — it's billed per use.)

### 4. Base64-encode the service account key

```bash
base64 -i service-account-key.json | tr -d '\n'
```

Copy the output — you'll paste it into a Render env var, not commit the file.

---

## Deploy on Render (you already have this connected)

1. Push this folder to a GitHub repo (private is fine).
2. In Render: New -> Cron Job -> connect the repo.
3. Settings:
   - **Build Command:** `npm install`
   - **Command:** `node index.js`
   - **Schedule:** `0 5 * * 1,3,5`
     (5am UTC = 8am East Africa Time, Mon/Wed/Fri — adjust the hour if you
     want a different local time)
4. Environment variables (Render dashboard -> Environment):
   - `ANTHROPIC_API_KEY`
   - `GOOGLE_SERVICE_ACCOUNT_KEY_B64`
   - `SOURCE_FOLDER_ID`
   - `OUTPUT_DOC_ID`
   - `RECENCY_DAYS` (optional, defaults to 4)
5. Save, then click **Trigger Run** to test it manually before trusting the
   schedule. Check the Doc for the new draft and the Render logs for errors.

---

## Running it locally to test first (recommended before deploying)

```bash
npm install
cp .env.example .env   # fill in the values
node -r dotenv/config index.js   # or: npm install dotenv first
```

---

## Extending this later

This is deliberately scoped to one job so it's easy to trust and debug. Once
it's running reliably, the same pattern (Drive read -> Claude -> Doc/Gmail
write, on a schedule) extends to other things you mentioned wanting a virtual
employee for — e.g. a PRUDEV II paravet EOI monitor, or a weekly cross-project
status digest. Each should be its own small script/cron job rather than one
do-everything agent, so a failure in one doesn't take down the others.
