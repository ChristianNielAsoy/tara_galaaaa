# ai_proxy edge function

One endpoint that proxies to Google Gemini (free tier) for three call kinds:

- `settlement_hint` — 1–2 sentence Taglish summary of outstanding settlements
- `smart_category` — one-word category suggestion from a description
- `describe_receipt` — vision call returning candidate totals + merchants

The client calls this function with its JWT; the function rate-limits per
profile (5 calls / trailing hour) by counting rows in `ai_usage`.

## Prereqs — one-time, manual

1. Get a free Gemini key at https://aistudio.google.com/apikey
2. Set as a Supabase secret (never commit):
   ```bash
   supabase secrets set GEMINI_API_KEY=<key>
   ```
3. Deploy:
   ```bash
   supabase functions deploy ai_proxy
   ```

## Invocation

Clients call this from the browser with the user's anon/auth JWT (NOT the
service-role key). The function resolves the profile from the JWT.

```jsonc
POST /functions/v1/ai_proxy
Authorization: Bearer <user-jwt>
Content-Type: application/json

{
  "kind": "settlement_hint",
  "payload": {
    "settlements": [
      { "from": "Kuya Boy", "to": "Bea", "amount_centavos": 24000 }
    ]
  }
}
```

Response:

```jsonc
{ "ok": true, "result": "Si Kuya Boy may utang kay Bea ₱240 — settle na!" }
```

Rate limit exceeded:

```jsonc
{ "ok": false, "error": "rate_limited", "retry_after_seconds": 3600 }
```

## ₱0/month notes

- Gemini free tier: 15 req/min, 1M tokens/day, shared across all callers of this key.
- Prompts kept tight: input <400 tokens, output capped at 128 tokens (hint/category)
  and 512 tokens (receipt vision).
- 5 calls/user/hour → max 120 calls/user/day. A 10-member barkada burns ≤1200
  calls/day, well inside the quota as long as prompts stay small.
- Supabase Edge Functions: 500k invocations/month free on Hobby.

## Design notes

- `ai_usage` has no INSERT policy — only the service-role-bearing edge function
  can write it. A client that tries to directly insert gets RLS'd out, so the
  authoritative counter can't be poisoned.
- Image data is base64 inline — no Storage round-trip. The client should
  compress to ≤500KB before sending (the same canvas/JPEG pipeline used for
  receipt uploads in DocsPage).
- All AI output is a _suggestion_ — the composable (`useAI`) returns the
  string and the UI pre-fills a form the user can edit before saving.
  CLAUDE.md: "AI output is always editable."
