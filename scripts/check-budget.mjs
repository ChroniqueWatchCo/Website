#!/usr/bin/env node
/**
 * Post-build size budget check (Section 13.7).
 * Budgets (gzipped, per page):
 *   JS total  < 10 KB
 *   CSS total < 20 KB
 *   HTML      < 60 KB per page
 * Also warns on any image in dist larger than 200 KB (raw).
 */
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

if (!existsSync(dist)) {
  console.error('[check-budget] dist/ not found — run astro build first.');
  process.exit(1);
}

const BUDGET_JS = 10 * 1024;
const BUDGET_CSS = 20 * 1024;
const BUDGET_HTML = 80 * 1024; // fail >80KB raw, warn >60KB
const MAX_IMAGE = 150 * 1024;

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir)) {
    const f = path.join(dir, e);
    const st = statSync(f);
    if (st.isDirectory()) out.push(...walk(f));
    else out.push({ file: f, size: st.size });
  }
  return out;
}

const files = walk(dist);
const gz = (f) => zlib.gzipSync(readFileSync(f)).length;

/* Total JS and CSS shipped by the site (deduped assets folder). */
let jsTotal = 0, cssTotal = 0;
for (const { file, size } of files) {
  if (file.endsWith('.js')) jsTotal += gz(file);
  else if (file.endsWith('.css')) cssTotal += gz(file);
}

/* Per-page weight: Astro inlines scoped component styles into each HTML page,
   so a style block is shipped once per page — summing them across all pages
   would double-count identical CSS. Measure unique inline CSS instead:
   collect every distinct <style> block across the site, gzip each once. */
const htmlFiles = files.filter((f) => f.file.endsWith('.html'));
let worstHtml = { file: '', size: 0 };
const uniqueInlineCss = new Set();
for (const h of htmlFiles) {
  const raw = readFileSync(h.file, 'utf8');
  for (const m of raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    uniqueInlineCss.add(m[1]);
  }
  if (h.size > worstHtml.size) worstHtml = { file: h.file, size: h.size };
}
for (const css of uniqueInlineCss) cssTotal += zlib.gzipSync(Buffer.from(css)).length;

/* Images over budget. */
const bigImages = files.filter(
  (f) => /\.(jpe?g|png|webp|avif|gif)$/i.test(f.file) && f.size > MAX_IMAGE
);

const kb = (n) => (n / 1024).toFixed(1) + ' KB';
const problems = [];

console.log('[check-budget] Site weights (gzip):');
console.log(`  JS total : ${kb(jsTotal)}  (budget ${kb(BUDGET_JS)})`);
console.log(`  CSS total: ${kb(cssTotal)}  (budget ${kb(BUDGET_CSS)})`);
console.log(`  Pages    : ${htmlFiles.length}, largest HTML ${kb(worstHtml.size)} (${path.relative(dist, worstHtml.file)})`);

if (jsTotal > BUDGET_JS) problems.push(`JS over budget: ${kb(jsTotal)} > ${kb(BUDGET_JS)}`);
if (cssTotal > BUDGET_CSS) problems.push(`CSS over budget: ${kb(cssTotal)} > ${kb(BUDGET_CSS)}`);
if (worstHtml.size > BUDGET_HTML) problems.push(`HTML page over budget: ${kb(worstHtml.size)} > ${kb(BUDGET_HTML)} (${worstHtml.file})`);
else if (worstHtml.size > 60 * 1024) console.warn(`  ! Largest HTML page ${kb(worstHtml.size)} exceeds the 60 KB soft target.`);
for (const img of bigImages) problems.push(`Image over ${kb(MAX_IMAGE)}: ${path.relative(dist, img.file)} (${kb(img.size)})`);

if (problems.length) {
  console.error('\n[check-budget] FAILED:');
  for (const p of problems) console.error('  ✗ ' + p);
  process.exit(1);
}
console.log('[check-budget] OK — all budgets met.');
