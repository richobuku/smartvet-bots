# AI & Veterinary Care News Bot

Runs on a schedule (default: weekly, Monday morning). Each run:
1. Uses Claude's web search to find 6-10 recent, distinct AI + veterinary
   care / animal health developments (news, research, product launches,
   funding, policy) from the last 1-2 weeks.
2. Writes a short, organized digest — headline + own-words summary + source
   link for each item, in your own words (never scraped/copied verbatim).
3. Creates a brand-new Google Doc titled "AI & Veterinary Care Digest —
   <date>" and shares it to your Gmail, so you get a notification email
   each time a new one lands.

This is a separate, independent script from the SmartVet LinkedIn bot — same
pattern, different job. If one breaks, the other keeps running.

---

## One-time setup

### 1. Reuse (or create) a Google service account

If you already set up the service account for the LinkedIn bot, you can reuse
it — same JSON key, same `GOOGLE_SERVICE_ACCOUNT_KEY_B64` value. If not,
follow the "Google Cloud service account" steps in the LinkedIn bot's README
(enable Drive API + Docs API, create the service account, download the JSON
key, base64-encode it).

### 2. Create a parent folder you own, and share it with the service account

This is the one detail that's different from the LinkedIn bot, and it matters:

1. In your own Google Drive, create (or pick) a folder — e.g. "AI Vet News
   Digests" — that **you** own.
2. Share it with the service account's email
   (`smartvet-bot@your-project.iam.gserviceaccount.com` or similar) as
   **Editor**.
3. Copy the folder ID from its URL: `drive.google.com/drive/folders/<THIS>`.

Why this matters: service accounts have no Drive storage quota of their own.
If the bot tried to create the Doc in the service account's own Drive, it
would fail. Creating it directly inside a folder you own routes the new file
against your quota instead, and works cleanly.

### 3. Anthropic API key

Same key as the LinkedIn bot works — reuse `ANTHROPIC_API_KEY`. This script
uses Claude's web search tool, which is billed per search plus tokens; a
weekly run with ~6-10 searches is a small, predictable cost.

### 4. Set your Gmail address

`SHARE_EMAIL` in `.env` — this is who gets the sharing notification email
each run. Defaults to richard@riverpoultry.com in the example file; change
it if you'd rather it land at hello@smartvet.africa or elsewhere.

---

## Deploy on Render

1. Push this folder to a GitHub repo (can be the same repo as the LinkedIn
   bot, as a sibling folder, or its own repo — either works).
2. Render: New -> Cron Job -> connect the repo.
3. Settings:
   - **Build Command:** `npm install`
   - **Command:** `node index.js`
   - **Schedule:** `0 4 * * 1`
     (4am UTC = 7am East Africa Time, every Monday — adjust as you like;
     e.g. `0 4 * * 1,4` for twice a week)
4. Environment variables:
   - `ANTHROPIC_API_KEY`
   - `GOOGLE_SERVICE_ACCOUNT_KEY_B64`
   - `PARENT_FOLDER_ID`
   - `SHARE_EMAIL`
5. Save, then **Trigger Run** manually to test before trusting the schedule.
   Check your Gmail for the share notification and open the Doc.

---

## A note on quality

Web search results vary — some weeks will surface excellent, specific items;
quiet weeks will surface fewer or more general ones. The prompt is written to
prefer skipping near-duplicate stories over padding the digest, so a shorter
digest some weeks is expected behavior, not a bug.
