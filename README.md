# Midnight Mail — New Year 2027

A responsive, single-page New Year greeting-card experience. Visitors can create a personalized card, generate a shareable URL, and send it to someone. Recipients open a digital letter and reveal the message.

## Run locally

Open `index.html` in a browser, or serve the folder with any static web server.

## Configure developer social links

Edit the `DEVELOPER_SOCIALS` object near the bottom of `index.html`:

```js
const DEVELOPER_SOCIALS = {
  instagram: "https://www.instagram.com/your_username/",
  facebook: "https://www.facebook.com/your_profile/",
  whatsapp: "https://wa.me/91XXXXXXXXXX"
};
```

Leave a value blank to hide that social network. These links are exclusively for the developer and appear in the post-card connection popup.

## Current scope

- Responsive homepage with a nostalgic house-and-mailbox illustration.
- New Year card creator with recipient, sender, message, and visual theme.
- Shareable card URLs using query parameters.
- Recipient letter-opening experience.
- Developer-only social connection popup.
- No account system or database required for this static prototype.

## Before production

- Configure and verify the developer's real social URLs.
- Add a backend if cards need persistent storage, revocation, analytics, moderation, or private delivery.
- Consider signed/expiring card identifiers if messages should not be editable through URL parameters.
- Test share links on mobile browsers and messaging apps.
