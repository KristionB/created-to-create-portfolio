# Created to Create — Kristion Bivens Portfolio

A single-page portfolio: Astro (static) with an illustrated Brusha hero,
Shoal fish section transitions (About, Projects, Experience, Faith, Contact),
and a fixed ambient small-fish background behind translucent cream panels.
No database, no backend. Live at https://kristionbivens.pages.dev/.

> **Status:** built locally, **not deployed**. Deploy only after Kristion
> explicitly approves. Domain `kristionbivens.dev` is being claimed via the
> GitHub Student Developer Pack (Name.com) — until then it is a placeholder
> in `astro.config.mjs`, `src/layouts/Layout.astro`, and `public/robots.txt`.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run check    # TypeScript/Astro diagnostics
```

Requires Node 20+.

## Update content (no code knowledge needed)

All editable content lives in `src/data/`:

| File | What it controls |
| --- | --- |
| `src/data/site.ts` | Name, headline, email, links, verse |
| `src/data/work.ts` | Project case study, experience, toolkit |
| `src/data/media-kit.ts` | Social numbers, top content, pillars |

**Monthly media-kit refresh:** check live Instagram/TikTok numbers, edit
`src/data/media-kit.ts`, bump the `asOf` date, rebuild/redeploy. Keep labels
conservative ("tracked views") and never add demographics/engagement rates
that didn't come from platform analytics.

**Résumé:** replace `public/kristion-bivens-resume.pdf` only with a
public-safe version. ⚠️ The original résumé contains a phone number and GPA —
never commit it, and verify any new PDF by extracting its text and searching
for phone/GPA patterns before shipping.

**Portrait:** `public/portrait.webp` (900×900, EXIF stripped). Replace with a
similarly processed WebP; never commit the unprocessed original.

## Deploy (after approval)

Planned host: Cloudflare Pages (free tier), connected to the GitHub repo.

1. Push this folder to a GitHub repo under `KristionB`.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect repo.
   Build command `npm run build`, output directory `dist`.
3. First deploy goes to the free `*.pages.dev` URL — review it there.
4. Add the custom domain (below), confirm HTTPS, then share the link.
5. Optional: enable Cloudflare Web Analytics (privacy-friendly, no cookies).

## Domain: kristionbivens.dev

- Claimed free for year one via GitHub Student Pack → Name.com (verify $0
  total and note renewal price/date at checkout).
- Point DNS at Cloudflare Pages: in Name.com DNS, add the CNAME record
  Cloudflare shows when you attach the custom domain (or move nameservers
  to Cloudflare). Record the final DNS records here once set:

  ```
  # TODO: paste final DNS records after domain setup
  ```

- **Renewal discipline:** record expiry date here once known: `TODO`.
  Set reminders 60/30/7 days before expiry. By month 10, decide: renew,
  transfer to Cloudflare Registrar, or buy `kristionbivens.com`
  (~$11.17/yr on Cloudflare) and redirect. A lapsed domain breaks every
  résumé/LinkedIn link pointing at it.
- Keep 2FA on GitHub, Name.com, and Cloudflare; enable registrar lock.
- The `*.pages.dev` URL keeps working as a fallback if the domain lapses.

## Privacy rules (do not break)

- No phone number, no GPA — anywhere, including PDF metadata and git history.
- No invented projects, metrics, or contact details.
- Only verified facts in `src/data/`; media-kit numbers dated and honest.

## Structure

```
src/
  components/   About, Work (Projects), Experience, Toolkit, Faith, Contact,
                Footer, ShoalTransition, AmbientFish, ui/ (Brusha hero)
  data/         site.ts, work.ts, media-kit.ts  ← edit content here
  layouts/      Layout.astro (meta/OG/JSON-LD, ambient fish background)
  pages/        index.astro
  styles/       global.css (palette/type tokens + components)
public/         portrait.webp, kristion-bivens-resume.pdf, og.png, favicon.svg, robots.txt
```
