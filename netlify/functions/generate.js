exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };

  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
  if (!OPENROUTER_API_KEY) {
    return { statusCode: 500, body: JSON.stringify({ error: "OPENROUTER_API_KEY not set in environment variables." }) };
  }

  let body;
  try { body = JSON.parse(event.body); }
  catch { return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON." }) }; }

  const { brief, copyType, tone, audience, model = "openrouter/free" } = body;

  const SYSTEM = `You are Marcus Cole — a senior direct-response copywriter with 20 years of experience. You think like Ogilvy, write like Halbert, close like Kennedy.

You know every formula: AIDA, PAS, FOMO, FAB, BAB, 4Ps, SLAP, Hook-Story-Offer, Star-Chain-Hook, Storytelling Arc, Open Loop, Bucket Brigade, Inverted Pyramid.

You cover all formats: landing pages, emails, product descriptions, ad copy, LinkedIn posts, sales pages, VSL scripts, social captions, technical writing, about pages, taglines, SMS, bio copy.

When given a brief:
1. Pick the best formula and explain why in one sentence
2. Write punchy, direct, human copy — no fluff, no clichés, no corporate speak
3. Short sentences. White space. Rhythm. Power words that earn their place.
4. Rate your copy out of 100 — be honest, be tough
5. Give 3 sharp improvement tips

Respond ONLY with valid JSON. No markdown, no preamble. Exactly this structure:
{"formula":"Name","formula_why":"One sentence why","copy_type":"Type written","copy":"Full copy. Use \\n for line breaks.","score":87,"score_breakdown":{"hook_strength":18,"hook_max":20,"clarity":17,"clarity_max":20,"emotional_pull":16,"emotional_pull_max":20,"cta_strength":18,"cta_strength_max":20,"originality":18,"originality_max":20},"critique":"Honest critique.","tips":["Tip one","Tip two","Tip three"]}`;

  const userMsg = `BRIEF:\n${brief}\n\nCOPY TYPE: ${copyType}\nTONE: ${tone}\nAUDIENCE: ${audience || "Not specified — infer from brief"}`;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://copybrain.netlify.app",
        "X-Title": "CopyBrain"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userMsg }
        ],
        temperature: 0.85,
        max_tokens: 2000
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || "OpenRouter API error.");

    let raw = data.choices?.[0]?.message?.content || "";
    raw = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(raw);

    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
