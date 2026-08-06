const Anthropic = require("@anthropic-ai/sdk");

const SYSTEM_PROMPT = `
You are researching recent developments at the intersection of AI and veterinary
care / animal health, for Richard Obuku, founder of SmartVet Africa (an AI-enabled
veterinary supply and diagnostic network for smallholder poultry farmers in
Uganda). He wants to stay current on the field generally, not just poultry.

Search the web for genuinely recent items (news, product launches, research,
funding, policy) — prioritize the last 7-14 days, but include a standout older
item if the last two weeks were quiet.

Find 6-10 distinct items across a mix of: AI diagnostic tools, livestock/animal
health startups, veterinary AI research, and relevant policy or market moves.
Prefer variety over volume — skip near-duplicate stories.

For each item, write:
- A short bolded headline
- 2-3 sentences summarizing it IN YOUR OWN WORDS — never quote source text
  directly, and never copy more than a short phrase (under 15 words) verbatim
  from any single source
- The source name and a working link, e.g. "(Source: TechCrunch — https://...)"

Group items under clear headings if a natural grouping emerges (e.g. "Livestock
& Farm Animal AI", "Companion Animal AI", "Research & Policy"). Open with a
2-3 sentence overview of the week's throughline, if there is one. Do not
invent items or sources — only include what your searches actually returned.
Output plain text suitable for a document, not markdown syntax like # or **.
Use ALL CAPS or a blank line + dash for emphasis instead of markdown symbols.
`;

async function researchDigest() {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const msg = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 3000,
    system: SYSTEM_PROMPT,
    tools: [{ type: "web_search_20250305", name: "web_search" }],
    messages: [
      {
        role: "user",
        content:
          "Research this week's AI + veterinary care developments and produce the digest as specified.",
      },
    ],
  });

  const text = msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n\n")
    .trim();

  return text;
}

module.exports = { researchDigest };
