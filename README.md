# Midnight Mail — New Year 2027

A multi-page public New Year mailbox. A mailbox owner creates one link and shares it publicly. Anyone with the link can leave their name and a New Year message. Messages remain sealed until the owner's fixed local New Year reveal instant.

## Pages
- `/` — home page
- `/how` — how it works
- `/create` — mailbox creation flow
- `/dashboard` — owner dashboard on the creator's browser
- `/mailbox/:id` — public message submission and post-reveal view

Vercel rewrites clean routes to the static app entrypoint. The frontend router uses browser history for back/forward navigation and short CSS transitions for screen changes.

## Release model
The browser sends its IANA timezone only at mailbox creation. The backend calculates 00:00 on 1 January 2027 in that timezone and stores the UTC release instant. The timezone itself is not stored. Message content is never returned before release; submissions close at the release instant. Public URLs contain only a random opaque mailbox ID.

## Database
- `mailboxes`: `id`, `public_id`, `owner_name`, `release_at`, `browser_id`
- `mailbox_messages`: `id`, `mailbox_id`, `sender_name`, `message`
- `mailbox_rate_limits`: `bucket_key`, `bucket_start`, `hits`

RLS is enabled. Browser roles do not access tables directly; the `cards` Edge Function uses server-side credentials. Daily cleanup removes mailboxes 30 days after reveal and rate-limit buckets older than two days.

## API
- `POST /mailboxes` — create using `ownerName`, `timeZone`, and `browserId`
- `POST /mailboxes/:id/messages` — submit `senderName` and `message`
- `GET /mailboxes/:id` — returns locked status/count before release and messages after release

## Deployment
Static frontend; no build or install command required. Deploy the repository root to Vercel. `vercel.json` provides clean route rewrites. The browser uses a public Supabase publishable key; server credentials remain inside Supabase.
