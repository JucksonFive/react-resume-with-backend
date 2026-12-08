---
description: "Server-side API routes of the website: input validation, secrets, abuse controls, error responses and visitor data"
applyTo: "react-resume-template/src/pages/api/**"
---

# API routes

The only server code of the website lives in `react-resume-template/src/pages/api/`: `chat.ts` forwards visitor chat messages to Telegram and `og.tsx` renders the Open Graph image on the edge runtime. General security rules are in `CONVENTIONS.md` §14; this file adds what is specific to these routes.

## Rules

- Reject unsupported methods with `405` and an `Allow` header, as `chat.ts` does.
- Parse the body and query with a Zod schema (`safeParse`) before using any value, and bound every string (`.max(…)`). Query parameters in `og.tsx` are untrusted and may only be rendered as text.
- Read secrets (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) from `process.env` inside the handler and fail closed with `500` when they are missing. Never return or log them.
- Keep the abuse controls of public write endpoints: the honeypot field, the rate limiter and the size limits. Changing them requires the user's approval.
- Escape visitor input before inserting it into an HTML-formatted message (`escapeHtml`).
- Respond with the stable shapes `{ok: true}` / `{ok: false, error}` and an accurate status code. Error messages are short English sentences; never forward upstream responses, stack traces or internal details.
- Log upstream failures with `console.error` and only the fields needed to diagnose them.
- Keep the request and response contract in sync with the client: `react-resume-template/src/components/ChatWidget/ChatWidget.tsx` validates the response with its own schema.
- Tests for a route call the handler with a fake request and assert status and body; the Telegram API must be faked, never called.

## Known gaps

- The rate limiter in `chat.ts` is in memory: it is best effort, per server instance, and resets on a cold start.
- `chat.ts` forwards the visitor's IP address, user agent and referring page to Telegram. Do not extend the data sent without approval.
- The API routes have no automated tests yet.
