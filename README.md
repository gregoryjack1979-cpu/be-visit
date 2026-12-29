# visit.bathroomexcellence.com

Personal appointment pages for Bathroom Excellence customers, built from Jack's
"BE appointment retention" kit (28 Dec 2026). Static site for GitHub Pages.

- `a/index.html#<token>`: the customer's personal page. The token is in the URL
  fragment, so it never reaches a server log. The page calls the portal API:
  - `GET  https://portal.dreamsetter.net/api/be/appt/<token>`
  - `POST .../<token>/confirm`, `/reschedule-request`, `/cancel` with `{"revision": n}`
  Success is shown only after the portal answers 200. 404/409/410 reload the latest
  state or show the "link isn't active" page.
- `assets/content.js`: every piece of wording and setting, including the three
  manager lines and the Day 5 fact waiting on Jack (marked PENDING JACK).
- `assets/visit.js`: rendering and buttons. `assets/style.css` is Jack's kit CSS;
  `assets/visit.css` adds the live-page bits.
- Team preview with sample details: `a/#preview` (turn off with
  `allowPreview: false` in `assets/content.js` before customers get links).
- No customer data or keys in any file. Pages are noindex; robots.txt disallows all.

The portal must allow CORS from `https://visit.bathroomexcellence.com` (GET, POST,
OPTIONS; `Content-Type: application/json`).
