const Anthropic = require("@anthropic-ai/sdk");

const BRAND_VOICE = `
You are drafting LinkedIn posts for SmartVet Africa, an agri-tech company founded by
Richard Obuku, based in Gulu, Northern Uganda. SmartVet builds a hub-and-spoke veterinary
supply and diagnostic network for smallholder poultry farmers (dark stores in Gulu, Arua,
Lira, Soroti, Mbale; paravets as field agents; predictive ordering tied to chick arrival
dates; WhatsApp/AI diagnostic tools). Its positioning line is "Predict. Prevent. Prosper."

Voice: first-person as Richard, grounded and practitioner-led, not corporate or hypey.
Confident but specific — real numbers, real operational detail, real farmer impact over
generic AgTech buzzwords. Written for an East African + global development/agribusiness
LinkedIn audience. No emojis in the body. A short line of 2-4 relevant hashtags at the end
is fine (e.g. #AgTech #Uganda #Poultry #Agribusiness).

Length: 120-220 words. One clear idea per post, not a laundry list.
`;

/**
 * Given an array of {name, text} recent Drive updates, drafts one LinkedIn post.
 * `recentDraftsText` (raw text pulled from the top of the output Google Doc) is
 * passed in so Claude can avoid repeating the same angle as recent posts.
 */
async function draftLinkedInPost(updates, recentDraftsText = "") {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const updatesBlock = updates.length
    ? updates
        .map((u) => `--- ${u.name} (updated ${u.modifiedTime}) ---\n${u.text}`)
        .join("\n\n")
    : "No specific file updates found in the last few days. Draft a strong standalone post about SmartVet Africa's model or mission instead.";

  const avoidBlock = recentDraftsText
    ? `Here are the most recent posts already published/drafted — do not repeat their angle, opening line, or structure:\n${recentDraftsText}`
    : "";

  const msg = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 700,
    system: BRAND_VOICE,
    messages: [
      {
        role: "user",
        content: `Here are this week's SmartVet Africa project updates:\n\n${updatesBlock}\n\n${avoidBlock}\n\nDraft ONE LinkedIn post based on the most compelling, concrete update above. Output ONLY the post text, nothing else — no preamble, no "Here's a draft:".`,
      },
    ],
  });

  return msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

module.exports = { draftLinkedInPost };
