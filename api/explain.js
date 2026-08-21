export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.FEATHERLESS_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "FEATHERLESS_API_KEY is not configured in Vercel." });

  let body;
  try { body = typeof req.body === "string" ? JSON.parse(req.body) : req.body; }
  catch { return res.status(400).json({ error: "Invalid JSON request." }); }

  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question) return res.status(400).json({ error: "Please enter a question." });
  if (question.length > 4000) return res.status(400).json({ error: "Question is too long. Please keep it under 4,000 characters." });

  const model = process.env.FEATHERLESS_MODEL || "Qwen/Qwen2.5-7B-Instruct";
  const siteUrl = process.env.SITE_URL || "https://offlineclass-mvp.vercel.app";

  try {
    const r = await fetch("https://api.featherless.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": siteUrl,
        "X-Title": "OfflineClass"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "You are OfflineClass AI, a patient learning assistant. Explain school concepts in simple, age-appropriate language. Use short sections, one concrete example, and a quick check question when helpful. Do not pretend to know facts you are unsure about." },
          { role: "user", content: question }
        ],
        temperature: 0.4,
        max_tokens: 700
      })
    });

    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = null; }

    if (!r.ok) {
      const detail = data?.error?.message || data?.message || text.slice(0, 500) || `Featherless returned HTTP ${r.status}`;
      return res.status(r.status).json({ error: `Featherless error: ${detail}`, model });
    }

    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return res.status(502).json({ error: "Featherless returned an empty response. Check that FEATHERLESS_MODEL is available on your Featherless plan.", model });
    }

    return res.status(200).json({ answer: content.trim(), model });
  } catch (err) {
    return res.status(502).json({ error: `Unable to reach Featherless: ${err?.message || "network error"}`, model });
  }
}
