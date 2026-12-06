# Sanity Studio — Chronique Watch Co.

Admin dashboard for products, brands, site settings and policies.
Spec reference: ../WATCH-STORE-BUILD-SPEC.md Section 10.

## One-time setup (owner/developer)

1. Create the project: https://sanity.io/manage → New project → "Chronique Watch Co."
   - Dataset name: `production`
   - After creation, go to API tab → set dataset **visibility to Public** (the site build reads without a token).
2. Copy the **Project ID** (looks like `abc12xyz`, shown in the URL of sanity.io/manage).
3. Local dev:
   ```bash
   cd studio
   npm install
   cp .env.example .env    # paste the Project ID into SANITY_STUDIO_PROJECT_ID
   npm run dev             # opens http://localhost:3333, browser login via GitHub
   ```
4. Deploy the hosted studio (one command, you stay logged in from step 3):
   ```bash
   npx sanity deploy --studio-name chronique
   ```
   → your admin panel lives at `https://chronique.sanity.studio`.

## Publish content changes → auto-rebuild site

See ../README.md "Sanity → Netlify rebuild webhook" (spec Section 15.3).

## Backups

Monthly: `npx sanity dataset export production backup-$(date +%F).tar.gz`

## Structure (left menu)

Products — Original · Products — Master Grade · All Products · Brands · Site Settings (singleton) · Policy Pages
