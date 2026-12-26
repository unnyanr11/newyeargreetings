# Midnight Mail — New Year 2027

Frontend for a scheduled New Year greeting-card service. Card messages are **never placed in URLs**. A share URL contains only an opaque server-generated card ID.

## Release schedule

All greetings are scheduled to become available at **2027-01-01 00:00:00 Asia/Kolkata (IST, UTC+05:30)**. The backend must enforce this release time using its own trusted clock. The browser countdown is informational only and must never be treated as authorization to reveal a card.

## Frontend features

- Responsive nostalgic mailbox homepage with an emerging-letter animation.
- Four card themes and live preview.
- Card creation posts message fields to the backend.
- Share links contain only `?card=<opaque-id>`.
- Recipient pages request the card from the backend and show a sealed/countdown state before release.
- Developer-only social profile popup after the greeting is opened.
- Reduced-motion support and accessible dialogs.

## Required backend API contract

The frontend currently expects same-origin API routes under `/api`. Deploy these routes before enabling card creation.

### POST /api/cards

Request JSON:
```json
{
  "recipient": "Friend",
  "sender": "Your name",
  "message": "Happy New Year!",
  "theme": "midnight",
  "releaseAt": "2027-01-01T00:00:00+05:30"
}
```

The server must validate and store the card, enforce size limits, and return a cryptographically random, unguessable opaque ID. Never echo the card content into the URL.

Response JSON:
```json
{ "id": "a-random-unguessable-id" }
```

### GET /api/cards/:id

Before release, return HTTP **423 Locked** and JSON:
```json
{ "released": false, "releaseAt": "2027-01-01T00:00:00+05:30" }
```

At or after release, return HTTP 200:
```json
{
  "released": true,
  "card": {
    "recipient": "Friend",
    "sender": "Your name",
    "message": "Happy New Year!",
    "theme": "midnight"
  }
}
```

Before release, the server must not return the recipient, sender, message, or any other private card content. Enforce the lock in the API/database layer even if someone changes their device clock, edits JavaScript, or calls the endpoint directly.

### Security and operational requirements

- Use a cryptographically secure random ID with sufficient entropy; do not use sequential database IDs as public identifiers.
- Apply server-side validation, rate limiting, request-size limits and abuse protection.
- Use parameterized database queries and restrict database credentials to server-side environment variables.
- Do not log card messages or expose them in analytics, error traces, URLs, referrers or social metadata before release.
- Set `Cache-Control: no-store` on card API responses.
- Use the database/server clock for release checks. The frontend's countdown is display-only.
- Decide retention and deletion policy for stored greetings.
- Add a generic Open Graph preview that does not reveal card content before release.

## Backend not connected yet

The frontend intentionally fails closed: if `POST /api/cards` is unavailable, it will show an error and will not generate a message-bearing fallback URL. Connect the API before accepting real cards.

## Developer social links

Edit `DEVELOPER_SOCIALS` at the top of `app.js` with the developer's public HTTPS profile URLs. These are developer profiles only; users do not create profiles.

## Run locally

Open `index.html` in a browser for the static homepage, or serve the directory with a local static server. Card creation and recipient lookup require the API described above.
