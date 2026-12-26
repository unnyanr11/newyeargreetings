# Midnight Mail — New Year 2027

A responsive, frontend-first New Year greeting-card experience inspired by the charm of a letter arriving in an old-fashioned mailbox.

## Features

- Responsive homepage with a nostalgic house, mailbox, floating letter and subtle animations.
- Four selectable greeting-card themes: Midnight Magic, Warm Wishes, Golden Classic and Fresh Beginnings.
- Live card preview while composing.
- Recipient name, sender name and message fields with sensible length limits.
- Shareable card links and WhatsApp share action.
- Recipient landing experience with an animated envelope-opening interaction.
- Developer-only Instagram, Facebook and WhatsApp connection popup after the recipient opens the card.
- Accessible labels, keyboard-friendly dialogs, focusable controls and reduced-motion support.
- No backend or third-party runtime dependency is required for the current frontend.

## Run locally

Open `index.html` in a browser, or serve this directory with any static web server.

## Configure the developer's social links

Edit the `DEVELOPER_SOCIALS` object at the top of `app.js`:

```js
const DEVELOPER_SOCIALS = {
  instagram: "https://www.instagram.com/your_username/",
  facebook: "https://www.facebook.com/your_profile/",
  whatsapp: "https://wa.me/91XXXXXXXXXX"
};
```

Only the developer's profiles are displayed. Leave a value blank to hide that platform. Use full HTTPS URLs.

## Backend integration later

This version deliberately works without a backend. Card contents are encoded in the share URL, so anyone with the link can read the greeting and the contents are not private or tamper-proof. Do not put sensitive information in a card.

When the backend is ready, replace URL-encoded card payloads with:
- A server-generated card ID and a short public share slug.
- Server-side validation and length limits.
- Stored card content with an optional expiry date and delete/revoke action.
- Rate limiting and abuse prevention for card creation.
- Optional sender ownership/authentication if users need to manage cards.
- OpenGraph metadata generated per card if rich WhatsApp/social previews are required.
- Privacy-conscious analytics, if desired.

The frontend's recipient route currently expects query parameters (`?card=1&to=...&from=...&message=...&theme=...`). This can be swapped for a backend lookup using a short card slug later.

## Deployment

This is a static site. It can be hosted on GitHub Pages, Vercel, Netlify or any static hosting provider. No build step is required.
