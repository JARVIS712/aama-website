# AADS CMS

Payload CMS for **aads.aama.lk**, served at **cms.aads.aama.lk** (admin at `/admin`, REST API at `/api`, GraphQL at `/api/graphql`).

Next.js + Payload 3, Postgres, media in an S3-compatible bucket. Hosted on Roar AI as its own app with root directory `cms`.

## What it holds

| Collection | Use | Public API |
|---|---|---|
| Services | The service cards | `GET /api/services` (published only) |
| Example setups | Business, system and custom fields | `GET /api/setups` (published only) |
| Platforms | "We work with" strip | `GET /api/platforms` |
| Media | Images and PDFs | `GET /api/media` |
| Enquiries | Contact-form inbox | `POST /api/enquiries` only; reading needs a login |
| Site settings (global) | Hero copy, contact details, SEO | `GET /api/globals/site-settings` |

Services and setups have drafts: the public API only returns published entries.

### Sending the contact form here

```js
fetch('https://cms.aads.aama.lk/api/enquiries', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name, business, email, phone, needs: ['ai'], message, website: '' }),
})
```

`needs` takes `zoho-frappe`, `web-app`, `ai`, `managed-it`, `not-sure`. `website` is a honeypot: leave it empty. Browser calls are allowed from `https://aads.aama.lk` and any origin in `CORS_ORIGINS`.

## Local development

```bash
cp .env.example .env   # set DATABASE_URL and PAYLOAD_SECRET
pnpm install
pnpm dev               # http://localhost:3000/admin
pnpm seed              # optional: load the current site content
```

Without `S3_BUCKET`, uploads are stored in `cms/media/` on disk.

## Changing the schema

The database is never auto-synced. After editing a collection:

```bash
pnpm migrate:create <name>
pnpm generate:types
```

Commit the new file in `src/migrations/`. Pending migrations run automatically when the server starts.

## Environment (Roar AI)

| Variable | Source |
|---|---|
| `DATABASE_URL` | Injected by the Roar database |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Injected by Roar file storage |
| `PAYLOAD_SECRET` | Set by hand, a long random string |
| `PAYLOAD_PUBLIC_SERVER_URL` | Optional. Set to `https://cms.aads.aama.lk` once that domain is live |
| `CORS_ORIGINS` | Other browser origins, comma separated (the Roar address while DNS is pending) |
