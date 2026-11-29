# Chronique Watch Co. — Website

Static Astro site + Sanity CMS + Netlify hosting, built to
[WATCH-STORE-BUILD-SPEC.md](./WATCH-STORE-BUILD-SPEC.md).

## Quick start (local)

```bash
npm install
cp .env.example .env      # optional: fill SANITY_PROJECT_ID once created
npm run dev               # http://localhost:4321
```

Without `SANITY_PROJECT_ID`, the site builds from sample data in
`src/data/sample-products.json` (dev only — production builds **fail** without
a real project, by design).

## Sanity setup — do this once

Full guide: [studio/README.md](./studio/README.md). Summary:

1. **Create the project** → https://sanity.io/manage (log in with GitHub)
   - Project name: `Chronique Watch Co.`
   - Dataset name: **`production`**
2. **Make the dataset public**: project → API tab → *Datasets* → set
   `production` visibility to **Public**. (The static build reads products
   without any token; no secrets needed.)
3. **Copy the Project ID** (short string like `abc12xyz`, visible in the URL at
   sanity.io/manage) and paste it to me / put it in `.env`:
   ```
   SANITY_PROJECT_ID=<your-id>
   ```
4. **Run the Studio locally** (already scaffolded in `/studio`):
   ```bash
   cd studio
   npm install
   cp .env.example .env    # set SANITY_STUDIO_PROJECT_ID=<your-id>
   npm run dev             # opens http://localhost:3333 → log in via browser
   ```
5. **Deploy the hosted admin panel** (so you can edit from anywhere):
   ```bash
   npx sanity deploy --studio-name chronique
   ```
   → your dashboard: `https://chronique.sanity.studio`
6. **Invite the shop owner as Administrator**: sanity.io/manage → your project
   → Members → Invite (email or share the project link). The project should be
   owned/administered by the shop owner long-term.

Then tell me the Project ID and I'll seed the two Casio products + settings
via the schema already wired in `src/lib/sanity.ts` / `src/lib/data.ts`.

## Content model (Studio left menu)

Products — Original · Products — Replica · All Products · Brands ·
Site Settings (single page for store name, WhatsApp number, hero, trust items,
payment terms, socials, SEO) · Policy Pages.

Key rules enforced in the Studio:
- Every product must be honestly marked **Original** or **Replica** (no default).
- 1–8 images required, alt text required, first image = main photo.
- Sold out = toggle `In Stock` off (page stays live, order button disabled).
- WhatsApp number lives in **one place** (Site Settings).

## Build & checks

```bash
npm run build   # astro build + content validation + size budget
```

## Deploy to Netlify

1. Push this repo to GitHub → Netlify → "Import an existing project" → pick the repo.
2. Build command `npm run build`, publish directory `dist`.
3. Site configuration → Environment variables → add:
   - `SANITY_PROJECT_ID` = your project ID
   - `SANITY_DATASET` = `production`
   - `SANITY_API_VERSION` = `2025-01-01`
   - `SITE_URL` = `https://<your-site>.netlify.app` (later your domain)
4. Rebuild — with a public dataset, no read token is ever stored.

### Auto-rebuild when you publish in Sanity

1. Netlify → Site configuration → Build & deploy → **Build hooks** → create
   hook "Sanity publish" → copy its URL.
2. Sanity → project → API → **Webhooks** → Add:
   - URL: the Netlify build-hook URL
   - Trigger on: **Create, Edit, Delete** (uncheck drafts if prompted — fires on published changes)
   - Filter: `_type in ["product", "brand", "siteSettings", "policyPage"]`
3. Publish something in the Studio → site redeploys in ~1–2 min.

## Rollback

Netlify → Deploys → pick the last good deploy → "Publish deploy". Instant,
because every deploy is atomic and self-contained.

## Backups

Monthly content export: `cd studio && npx sanity dataset export production backup-$(date +%F).tar.gz`

## Images

Served from Sanity's CDN via `src/lib/images.ts` (webp/avif, sized, q≈72).
If free-plan bandwidth ever becomes an issue, that one file can switch to
Astro's build-time image pipeline.

## Legal note

Replicas are labelled as replicas everywhere (badge, disclosure, policies) and
are not represented as genuine brand products. See spec Section 2.9.
