# OfflineClass

OfflineClass is an offline-first learning prototype for the Suvidha AI Virtual Hackathon 2026. It helps students continue learning when internet access is unreliable.

## Featherless AI
The AI Explain feature calls Featherless server-side through `/api/explain`. The API key is never exposed to browser code.

Set these Vercel Environment Variables:

- `FEATHERLESS_API_KEY` — your Featherless API key
- `FEATHERLESS_MODEL` — optional; defaults to `Qwen/Qwen2.5-7B-Instruct`
- `SITE_URL` — optional; your deployed site URL

Featherless provides an OpenAI-compatible `/v1/chat/completions` endpoint. Use a model ID available to your account/plan.

## Vercel
Deploy this folder as the project root. Leave Build Command and Output Directory empty. The `/api/explain.js` function is deployed automatically.

## Security
Never commit `.env`, `.env.local`, or real API keys.
