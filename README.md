# AAMA

This repo holds two sites:

| Folder | Site | Stack |
|---|---|---|
| `/` (root) | **aama.lk**, the AAMA group landing page | Astro (static) |
| `politics/` | **politics.aama.lk**, AAMA Politics plus the Budget 2027 explorer | Static HTML with in-browser React |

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

## Deploying on Vercel

- **aama.lk**: project root = repo root (`vercel.json` sets Astro).
- **politics.aama.lk**: a second project with Root Directory = `politics` and no build step.
