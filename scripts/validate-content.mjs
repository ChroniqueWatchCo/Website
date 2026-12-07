#!/usr/bin/env node
/**
 * Build-time content validation (Section 14.2).
 * Reads the JSON that `astro build` writes to dist/content-report.json
 * (emitted by BaseLayout) and fails the build with a clear message listing
 * every offending document. Netlify then keeps serving the previous
 * successful deploy, so a bad CMS edit can never break the live site.
 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportPath = path.join(root, 'dist', 'content-report.json');

const IS_PRODUCTION =
  process.env.CONTEXT === 'production' ||
  process.env.NETLIFY === 'true' ||
  (process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'main');

if (!existsSync(reportPath)) {
  console.error(
    `[validate-content] Missing ${path.relative(root, reportPath)}. ` +
    'Did the Astro build run first? (npm run build executes this script after astro build.)'
  );
  process.exit(1);
}

let report;
try {
  report = JSON.parse(readFileSync(reportPath, 'utf8'));
} catch (err) {
  console.error('[validate-content] Could not parse dist/content-report.json:', err.message);
  process.exit(1);
}

const errors = [];
const warn = (msg) => errors.push(msg);

/* ---------------- Site settings ---------------- */
const s = report.settings ?? {};
const waDigits = String(s.whatsappNumber ?? '').replace(/\D/g, '');
if (!s.storeName || String(s.storeName).includes('REPLACE_ME')) {
  const msg = 'Site Settings: storeName is missing or still a REPLACE_ME placeholder.';
  if (IS_PRODUCTION) warn(msg);
  else console.warn(`[validate-content] WARNING (dev/sample data): ${msg}`);
}
if (!(waDigits.length >= 10 && waDigits.length <= 15)) {
  const msg = `Site Settings: whatsappNumber "${s.whatsappNumber}" is invalid (need 10–15 digits, international format without + or spaces).`;
  if (IS_PRODUCTION) warn(msg);
  else console.warn(`[validate-content] WARNING (dev/sample data): ${msg}`);
}

/* ---------------- Products ---------------- */
const products = report.products ?? [];
const brandSlugs = new Set(products.map((p) => p.brand?.slug).filter(Boolean));
const seenSlugs = new Map();

for (const p of products) {
  const at = `Product "${p.name || p.slug || '(unnamed)'}"`;

  if (p.type !== 'original' && p.type !== 'master-grade') {
    warn(`${at}: type must be exactly "original" or "master-grade" (got "${p.type}").`);
  }
  if (!p.slug) warn(`${at}: missing slug.`);
  if (typeof p.price !== 'number' || !Number.isFinite(p.price) || p.price <= 0) {
    warn(`${at}: price must be a positive number (got ${JSON.stringify(p.price)}).`);
  }
  if (p.oldPrice != null && !(p.oldPrice > p.price)) {
    warn(`${at}: oldPrice (${p.oldPrice}) must be greater than price (${p.price}).`);
  }
  if (!p.brand || !p.brand.slug) {
    warn(`${at}: references a brand that does not exist (brand is empty).`);
  } else if (!brandSlugs.has(p.brand.slug)) {
    warn(`${at}: references unknown brand "${p.brand.slug}".`);
  }
  const images = Array.isArray(p.images) ? p.images : [];
  if (images.length === 0) warn(`${at}: has no images.`);
  images.forEach((img, i) => {
    if (!img.alt || !String(img.alt).trim()) warn(`${at}: image #${i + 1} is missing alt text.`);
  });

  // Duplicate slugs.
  if (p.slug) {
    if (seenSlugs.has(p.slug)) warn(`Duplicate slug "${p.slug}" used by multiple products.`);
    else seenSlugs.set(p.slug, at);
  }

  // Sample data must never reach production.
  if (IS_PRODUCTION) {
    const localPaths = images.map((img) => img.local || '').join(' ');
    if (/\/placeholders\//.test(localPaths) || /^Sample /i.test(p.name || '')) {
      warn(`${at}: appears to be SAMPLE DATA — production builds must come from Sanity, not sample-products.json.`);
    }
  }
}

if (IS_PRODUCTION && report.usingSampleData) {
  errors.push('FATAL: production build was generated from sample data. Fix: deploy the Sanity Studio in this repo, create Site Settings + at least one Product in it and click Publish, then push again. Until then Netlify keeps serving the previous successful deploy.');
}

/* ---------------- Policies referenced by product pages ---------------- */
const policies = report.policies ?? [];
const policySlugs = new Set(policies.map((x) => x.slug));
for (const needed of [
  'about',
  'shipping',
  'payment-terms',
  'terms',
  'privacy',
  'faqs',
  'warranty-original',
  'returns-original',
  'warranty-master-grade',
  'returns-master-grade',
]) {
  if (!policySlugs.has(needed)) warn(`Policy page "${needed}" is missing — the site requires this slug.`);
}

/* ---------------- Result ---------------- */
if (errors.length > 0) {
  console.error(`\n[validate-content] FAILED with ${errors.length} problem(s):`);
  for (const e of errors) console.error('  ✗ ' + e);
  console.error('\nFix the content in Sanity Studio (or .env), then rebuild. The previous deploy stays live.\n');
  process.exit(1);
}

console.log(`[validate-content] OK — ${products.length} products, ${policies.length} policies validated.`);
