# Our Travels

A private travel scrapbook. React frontend, small Node server. No database.

## Run it

```sh
npm install
cp .env.example .env     # then edit the emails
npm run build
npm start                # http://localhost:3000
```

For live editing while you work: `npm run dev` and open http://localhost:5173.

With `DEV_AUTO_LOGIN=admin` in `.env` you are signed in as the admin automatically (never works in production). Use `guest` to preview her view (needs `GUEST_EMAIL`). With `DEV_CODE=000000` in `.env`, any allowed email signs in with code `000000`. Without it, the code is printed in the server terminal.

## How sign-in works

- Two emails are allowed: `ADMIN_EMAIL` (you, can edit) and `GUEST_EMAIL` (her, view only).
- You enter your email, get a 6-digit code, and enter it. The session lasts 30 days.
- Codes live in server memory, expire in 10 minutes, and allow 5 tries.
- Everything (words, photos) is behind sign-in. Nothing is public except the login page.

## How saving works

Edits are held in memory and written to `DATA_DIR/state.json` about a second later. Uploaded photos go to `DATA_DIR/uploads/`. The server also writes on shutdown.

Deployed, `DATA_DIR` must be on a persistent disk or volume. If it isn't, edits and uploads are lost on every redeploy.

See `DEPLOY.md` for a step-by-step guide to putting this on a server.

## Production settings

Set these as environment variables on the host (never commit them):

| Name | What |
| --- | --- |
| `NODE_ENV` | `production` |
| `ADMIN_EMAIL`, `GUEST_EMAIL` | the two allowed emails |
| `SESSION_SECRET` | 32+ random characters, e.g. `openssl rand -hex 32` |
| `SMTP_URL`, `MAIL_FROM` | an SMTP account used to send the codes |
| `DATA_DIR` | persistent folder, e.g. `/data` |
| `TRUST_PROXY` | `1` when behind a reverse proxy or load balancer |

The server refuses to start in production if the secret or SMTP settings are missing. Serve it over HTTPS only. A `Dockerfile` is included and works on any host that runs containers and can mount a volume at `/data`.

Text-message codes are not built. Email only.

### Getting an SMTP account

Easiest free option, using a personal Gmail account (not a work one):

1. Turn on 2-Step Verification for the Google account.
2. Go to https://myaccount.google.com/apppasswords and create an app password. You get 16 letters. Remove the spaces.
3. Set:
   - `SMTP_URL=smtps://you%40gmail.com:YOURAPPPASSWORD@smtp.gmail.com:465` (the `@` in your address is written `%40`)
   - `MAIL_FROM="Our Travels <you@gmail.com>"`

Codes will come from that Gmail address. Any email provider that gives you SMTP details (host, port, username, password) works the same way: `smtps://USER:PASSWORD@HOST:465`.

To test it locally: in `.env`, delete `DEV_CODE`, set your real `ADMIN_EMAIL`, `SMTP_URL` and `MAIL_FROM`, restart `npm start`, and check that a real code arrives.

## Checks

Every pull request runs `.github/workflows/ci.yml`: it builds the app, starts it, and drives it in a real browser (desktop and phone size). It checks sign-in, that guests can't edit, that uploads show up and survive a reload, and that the page doesn't scroll sideways. Screenshots are saved with the run under the `playwright-report` artifact.

Run the same thing locally: `npx playwright install chromium` once, then `npm run test:e2e`.

## Adding content

See `ADDING_CONTENT.md`.
