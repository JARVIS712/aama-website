# AAMA group site: plan

## Decisions (agreed 2026-12-03)

| Topic | Decision |
|---|---|
| Design reference | "Keydris" landing page (gestalt.stream): 12-column visible grid, Inter Tight light display type, sage canvas, photography in grid cells with small tags laid over it, isometric diagram, dark mid-page band, numbered CTA, dark footer with a globe arc. |
| Brand | Reference layout and type with AAMA forest green `#1D3B3A` (from the logo) in place of the reference green. Each company gets a small accent square. |
| Politics site | Moves unchanged to `politics/` and is served from **politics.aama.lk** as its own Vercel project (Root Directory = `politics`). |
| Repo layout | Group site at the repo root. |
| Framework | Astro (static output) with self-hosted fonts and build-time image optimisation. |
| Language | English only at launch. All copy sits in `src/data/` so translations can be added later. |
| Imagery | Free Unsplash photos as placeholders in `src/assets/photos/`, graded to the palette in CSS. Swap for AAMA's own photos later. |

## Brand architecture

AAMA (parent) has five companies:

1. **Paperly**: AI exam engine for school students.
2. **AAMA News**: AI news engine that aggregates sources and produces neutral stories.
3. **AAMA Politics**: campaign engineering, cybersecurity and predictive analysis (politics.aama.lk).
4. **Aadhi Digital Services (AADS)**: IT services (Zoho, Frappe, managed IT), web and app design, AI integration.
5. **Janakan Talks**: podcast by co-founder Janakan Sivanyanam.

These fall into three sectors: **Media** (News, Talks), **Technology** (Paperly, AADS) and **Public life** (Politics).

## Page sections (mapped from the reference)

| # | Reference section | AAMA section |
|---|---|---|
| 1 | Nav + "Talk to our team" | Nav: Companies, Digital Services, About, Contact, plus "Work with us" |
| 2 | Hero with aerial photo and Allow/Reject tags, industry tab row | Hero "Information, engineered for Sri Lanka." Photo with one tag per company. The tab row lists the five companies and cycles the tags. |
| 3 | "Works with the models you approve" grid | "Works with the platforms you already run": business software and AI model rows |
| 4 | Isometric layers + rows table | "One group. Five companies." Isometric layers for Media / Technology / Public life, then one row per company |
| 5 | Industry photo strip | Company photo strip: the active tile expands with its description and link |
| 6 | Dark "From request to approved action" | Dark "From brief to working system." Photo, an example engagement card, and steps 01 Listen / 02 Build / 03 Run |
| 7 | "The control layer" diagram | "Digital services for growing businesses." Diagram: Your business → AADS (IT services, Web & apps, AI integration) → outcomes |
| 8 | Stats row | 5 companies · 3 sectors · 1 shared engineering team |
| 9 | Three-up principles band | Facts first / Engineering first / Built for Sri Lanka |
| 10 | "Bring governed AI agents to your team" + numbered CTA | "Bring us the problem. We'll bring the right team." 01 / 02 / 03 and a green CTA block |
| 11 | Dark footer + globe arc | Dark footer: companies, services, company, contact, with the globe arc marking Sri Lanka |

## Still needed from AAMA

- Contact email, phone and office address (placeholders in `src/data/site.ts`)
- Logos for Paperly and AADS (text wordmarks until then)
- Links for Paperly, AAMA News and Janakan Talks (YouTube / Spotify)
- Real photos to replace the stock placeholders
- Any figures you're happy to publish, such as students, stories or clients, to replace the neutral stats

## Deployment

- `aama.lk` → Vercel project on the repo root (framework preset Astro, `npm run build`, output `dist/`).
- `politics.aama.lk` → second Vercel project, Root Directory `politics`, no build step.
