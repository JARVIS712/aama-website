# AAMA

This repo holds **aama.lk**, the AAMA group landing page (Astro, static), and for now the AADS CMS.

| Folder | Site | Stack |
|---|---|---|
| `/` (root) | **aama.lk**, the AAMA group landing page | Astro (static) |
| `cms/` | **cms.aads.lk**, Payload CMS for AADS (see `cms/README.md`) | Next.js + Payload, Postgres |

The other sites have their own repos:

- **politics.aama.lk**: [JARVIS712/aama-politics](https://github.com/JARVIS712/aama-politics)
- **aads.lk** and its CMS: [JARVIS712/aads-website](https://github.com/JARVIS712/aads-website)

`cms/` is also in aads-website, but the live Roar app `aama-aads-cms` still deploys from this repo, so CMS changes go here until that app moves. Keep the two copies in sync.

## Group site

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs dist/
```

- Copy and company data: `src/data/companies.ts`, `src/data/site.ts`
- Sections: `src/components/`
- Styles: `src/styles/global.css` (12-column grid; the unit `--size` is set in `src/layouts/Base.astro`)
- Interactions: `src/scripts/main.ts`
- Photos: `src/assets/photos/`. These are Unsplash placeholders, optimised to WebP at build time. Replace a file with one of the same name to swap it.

The plan and the open items are in `docs/group-site-plan.md`.

## Analytics (PostHog)

Set `PUBLIC_POSTHOG_KEY` (and optionally `PUBLIC_POSTHOG_HOST`, default US cloud) as a build-time environment variable on the host. Without a key the site builds with no analytics and loads no PostHog code. See `.env.example`.

Besides pageviews and autocapture, the site sends:

| Event | Properties | When |
|---|---|---|
| `cta_clicked` | `location`: nav, mobile_menu, hero, hero_companies, contact_block, footer_email | A "Work with us" or contact link is clicked |
| `company_clicked` | `company`, `location`: directory, footer | A company row or footer link is clicked |
| `company_tab_selected` | `company` | A visitor picks a company tab in the hero |

Every event carries `site: aama-group`.
