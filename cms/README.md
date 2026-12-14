# AADS CMS

Payload CMS for **aads.lk**, served at **cms.aads.lk** (admin at `/admin`, REST API at `/api`, GraphQL at `/api/graphql`).

Next.js + Payload 3, Postgres, media in an S3-compatible bucket. Hosted on Roar AI as its own app with root directory `cms`.

## What it holds

| Collection | Use | Public API |
|---|---|---|
| Posts | Blog posts (drafts, autosave, scheduled publishing, live preview) | `GET /api/posts` (published only) |
| Categories | Blog topics | `GET /api/categories` |
| Authors | Blog bylines | `GET /api/authors` |
| Services | The service cards | `GET /api/services` (published only) |
| Example setups | Business, system and custom fields | `GET /api/setups` (published only) |
| Platforms | "We work with" strip | `GET /api/platforms` |
| Media | Images and PDFs | `GET /api/media` |
| Enquiries | Contact-form inbox | `POST /api/enquiries` only; reading needs a login |
| Guide downloads | People who downloaded a guide (name, business, phone, email, language); each is also added to the AAMA CRM | `POST /api/guide-downloads` only; reading needs a login |
| Site settings (global) | Hero copy, contact details, SEO | `GET /api/globals/site-settings` |

Services and setups have drafts: the public API only returns published entries.

### Contact form

The form on aads.lk posts to `/api/enquiries` on its own domain; the AADS nginx passes that one endpoint (POST only) to this app. If the CMS does not answer, the form falls back to Formspree so no enquiry is lost. A hidden `website` field catches bots.

### Guide downloads and the CRM

aads.lk/lankaqr-guide asks for a name and phone number (business and email optional) and a language, then downloads the PDF from `aads/downloads/`. The form posts to `/api/guide-downloads` on aads.lk, which nginx passes to this app.

Each new entry is added to the AAMA CRM (Frappe CRM on **admin.aama.lk**) before it is saved: a **CRM Lead** with source **LankaQR Guide** (or, if an open lead already has that email or mobile number, that lead), plus a note saying which guide and language. The lead's ID is kept in the entry's **CRM lead** field. If the CRM does not answer, the entry keeps the error under **CRM error**; tick **Send to the CRM again on save** to retry. The visitor gets the PDF either way, and if the CMS itself is down the form falls back to Formspree.

| Variable | Value |
|---|---|
| `FRAPPE_URL` | `https://admin.aama.lk` |
| `FRAPPE_API_KEY` | API key of the CRM user the website acts as (needs to create CRM Lead and FCRM Note, and read CRM Lead) |
| `FRAPPE_API_SECRET` | its API secret: **a secret, set it only in the Roar console** |
| `FRAPPE_LEAD_OWNER` | Optional. The CRM user (email) new leads go to, e.g. a salesperson; otherwise the CRM may make the API user the owner |

Until the first three are set, entries are kept here only, with a CRM error saying so.

To add another guide: put the PDFs in `aads/downloads/`, add the page in `aads/deploy/pages.py`, add the guide to `GUIDES` in `src/collections/GuideDownloads.ts` (with its CRM lead source, which must exist in the CRM), and add the value to the `guide` enum with a migration.

## Email

Payload sends email over SMTP once these are set on the Roar app (Settings → Environment). Until then, emails (including password resets) only go to the server log.

| Variable | Example |
|---|---|
| `SMTP_HOST` | `smtppro.zoho.com` (Zoho Mail), `smtp.gmail.com` (Google Workspace), `smtp.resend.com` |
| `SMTP_PORT` | `465` (default, SSL) or `587` |
| `SMTP_USER` | the mailbox or API user |
| `SMTP_PASS` | its password or app password: **a secret, set it only in the Roar console** |
| `SMTP_FROM` | `no-reply@aads.aama.lk` (must be allowed to send from by the provider; defaults to `SMTP_USER`) |
| `SMTP_FROM_NAME` | `AADS` (default) |

New enquiries are emailed to the addresses in **Site settings → Contact → Send new enquiries to**, with Reply-To set to the visitor, so replying goes straight to them.

## Blog

The blog is rendered by this app (server-side, so search engines see full pages):

| Path | Page |
|---|---|
| `/blog` | Latest posts; a post marked **Featured** shows large at the top |
| `/blog/<slug>` | A post |
| `/blog/category/<slug>` | Posts in one topic |
| `/blog/rss.xml`, `/blog/sitemap.xml` | Feed and sitemap |
| `/blog/preview?slug=…` | Draft preview for logged-in editors (the admin's Preview and live-preview use it) |

Pages: `src/app/(blog)/`. Parts: `src/components/blog/`. Styles: `src/app/(blog)/blog.css`, which loads **after the AADS site's own `css/site.css`** (fetched from `SITE_URL`) so the blog uses the same tokens, nav, footer and frame.

Visitors read it at **aads.lk/blog**: the AADS site's nginx (`aads/Dockerfile`, `aads/deploy/`) proxies `/blog` and `/_next` to this app. It strips cookies, so drafts can never be shown there; previews work on the CMS address only. If the CMS is down, the rest of aads.lk keeps working and `/blog` shows a short "not answering" page.

Post bodies support headings (H2, H3), lists, quotes, links, images, and two blocks: **Code** (with a filename bar, like the home page's code panel) and **Callout** (note, tip, warning). Reading time is worked out on save.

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
| `PAYLOAD_PUBLIC_SERVER_URL` | Optional. Set to `https://cms.aads.lk` once that domain is live |
| `SITE_URL` | `https://aads.lk`: canonical URLs, nav links, the stylesheet |
| `CMS_PUBLIC_URL` | Address used for image URLs in blog pages; `https://cms.aads.lk` once DNS is live |
| `CORS_ORIGINS` | Other browser origins, comma separated (the Roar address while DNS is pending) |
