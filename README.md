# Midnight Mail — New Year 2027

A lightweight static greeting-card frontend backed by Supabase Edge Functions and a private Postgres table. Card content is never included in share URLs.

## Release and privacy model

- The browser detects the sender's IANA timezone with `Intl.DateTimeFormat().resolvedOptions().timeZone`.
- The server calculates the instant corresponding to 2027-01-01 00:00 in that timezone and stores it as UTC `timestamptz`.
- The sender's timezone and release instant are fixed at creation; recipient timezone and later travel do not change release.
- The database is private: RLS is enabled and browser roles have no table grants.
- The Edge Function checks release time before fetching private fields. Before release it returns only `released:false` and `releaseAt`.
- The browser countdown is informational only. A click always rechecks the backend.
- Share URLs contain only a 32-character random opaque ID.

## Supabase resources

Project: `lzbtieafktfgscrainjz` (MidnightMail, eu-west-1)

- Table: `public.greeting_cards`
- Edge Function: `cards` at `/functions/v1/cards`
- Database fields are bounded: recipient/sender 48 chars, message 420 chars, fixed theme enum, IANA timezone, release timestamp and expiry timestamp.
- Lookup is by unique public ID; expiry has an index.
- Service credentials remain inside the Edge Function. The frontend contains only the publishable API key.

## API

The function accepts:
- `POST /functions/v1/cards/cards` with `recipient`, `sender`, `message`, `theme`, and `timeZone`.
- `GET /functions/v1/cards/cards/:id`.

Responses use `Cache-Control: no-store`. Creation rejects invalid zones, themes, empty messages and cards whose local New Year release has already passed.

## Frontend

- Responsive nostalgic mailbox layout and four themes.
- Live preview and 420-character counter.
- Accessible dialogs, keyboard focus, reduced-motion support and smooth GPU-friendly transitions.
- No message-bearing URLs, client-side release authority, polling or Realtime subscription.

## Operational follow-up

The table includes `expires_at` set to 30 days after release and an index to support cleanup. A scheduled retention cleanup still needs to be enabled in this project; do not treat expiry timestamps alone as automatic deletion. Add rate limiting at the edge/gateway before promoting to a high-traffic public launch. Test create, locked read, released read, malformed IDs, CORS and abuse controls before announcing the service.

## Run locally

Serve the static files with any static HTTP server. The deployed Supabase Edge Function is the API. No secrets belong in the repository.
