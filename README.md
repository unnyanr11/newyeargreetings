# Midnight Mail — New Year 2027

A public New Year mailbox. A user creates one mailbox link and shares it publicly. Anyone with the link can submit their name and a message. Messages remain private until the mailbox's fixed reveal time, then all messages are shown together.

## Release model
- The mailbox owner’s browser supplies its IANA timezone when creating the mailbox.
- The backend calculates 2027-01-01 00:00 in that timezone and stores the resulting UTC instant. The owner's timezone and release instant do not change if they travel later.
- All messages submitted to that mailbox share the same release instant.
- Message submission closes at release time. Before release, GET returns mailbox owner and release time only, never message content.
- After release, GET returns the submitted messages. Public link contains only an opaque random mailbox ID.

## Backend
Supabase project: MidnightMail (`lzbtieafktfgscrainjz`).
- `public.mailboxes`: mailbox owner, public ID, timezone, release and expiry.
- `public.mailbox_messages`: sender name and message, linked to mailbox.
- `public.mailbox_rate_limits`: hashed IP rate-limit buckets.
- RLS enabled; browser roles have no table grants. Edge Function `cards` accesses tables server-side.
- Daily Cron deletes mailboxes expired 30 days after reveal; message rows cascade-delete.
- Edge function rate limits mailbox creation and message submission by hashed client IP, per one-hour bucket.

## API
- `POST /mailboxes`: create a mailbox using `ownerName` and `timeZone`.
- `POST /mailboxes/:id/messages`: submit `senderName` and `message`.
- `GET /mailboxes/:id`: before reveal returns locked status only; after reveal returns all messages (maximum 500 per mailbox response).

## Frontend
Static HTML/CSS/JS; deploy on Vercel with the root directory `./` and preset `Other`. No build command, install command, or environment variables required. The public Supabase publishable key is in the browser; service credentials remain server-side.

## Notes
The release time is fixed per mailbox owner's timezone. Submissions are limited to 48 characters for names and 420 characters for messages. The API applies a basic IP-based limit of 3 mailbox creations/hour and 12 submissions/hour. For very large public campaigns, add CAPTCHA/Turnstile and edge-level abuse controls.
