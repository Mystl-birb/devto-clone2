// tools/measure.mjs
// Opens dev.to and your localhost, reads computed CSS of matching elements,
// and prints only the values that differ.
//
// Run from the repo root:   node tools/measure.mjs
// Options:                  node tools/measure.mjs --all      (show matching values too)
//                           node tools/measure.mjs --show     (open visible browser windows)
//                           node tools/measure.mjs --width 800 (measure at another screen width)

import { chromium } from 'playwright';

const REAL = 'https://dev.to/';
const OURS = 'http://localhost:3000/';

// ---- what to compare ------------------------------------------------------
// name: label for the table
// real: CSS selector on dev.to   (if "NOT FOUND", inspect dev.to and fix it)
// ours: CSS selector in our app
// The FIRST element matching each selector is measured.
const PAIRS = [
  { name: 'layout',          real: '#index-container',                 ours: '.home' },
  { name: 'card',            real: '.crayons-story',                   ours: '.story' },
  { name: 'card title',      real: '.crayons-story__title a',          ours: '.story-title a' },
  { name: 'author name',     real: '.crayons-story__meta .crayons-story__secondary', ours: '.story-author' },
  { name: 'date',            real: '.crayons-story__meta time',        ours: '.story-top time' },
  { name: 'tag',             real: '.crayons-story__tags .crayons-tag',ours: '.story-tag' },
  { name: 'tag #',           real: '.crayons-tag__prefix',             ours: '.story-tag-hash' },
  { name: 'card bottom',     real: '.crayons-story__bottom',           ours: '.story-bottom' },
  { name: 'reading time',    real: '.crayons-story__save small',       ours: '.story-bottom small' },
  { name: 'feed tabs row',   real: '.crayons-navigation',              ours: '.feed-tabs' },
  { name: 'feed tab',        real: '.crayons-navigation__item:not(.crayons-navigation__item--current)', ours: '.feed-tab:not(.feed-tab-active)' },
  { name: 'feed tab active', real: '.crayons-navigation__item--current', ours: '.feed-tab-active' },
  { name: 'sidebar link',    real: '.sidebar-navigation-link', ours: '.sidebar-link' },
];

const PROPS = [
  'display', 'width', 'height',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'gap', 'grid-template-columns', 'justify-content', 'align-items',
  'border-radius', 'border', 'box-shadow', 'background-color',
  'color', 'font-family', 'font-size', 'font-weight', 'line-height',
];
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const showAll = args.includes('--all');
const headless = !args.includes('--show');
const wIdx = args.indexOf('--width');
const width = wIdx >= 0 ? Number(args[wIdx + 1]) : 1280;

async function measure(browser, url) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const result = await page.evaluate(({ pairs, props, side }) => {
    const out = {};
    for (const p of pairs) {
      const el = document.querySelector(p[side]);
      if (!el) { out[p.name] = null; continue; }
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const vals = {};
      for (const prop of props) vals[prop] = cs.getPropertyValue(prop);
      vals.width = r.width.toFixed(2) + 'px';
      vals.height = r.height.toFixed(2) + 'px';
      out[p.name] = vals;
    }
    return out;
  }, { pairs: PAIRS, props: PROPS, side: url === REAL ? 'real' : 'ours' });
  await page.screenshot({ path: url === REAL ? 'measure-real.png' : 'measure-ours.png' });
  await page.close();
  return result;
}

const browser = await chromium.launch({ headless });
console.log(`Measuring at ${width}px wide...`);
const real = await measure(browser, REAL);
const ours = await measure(browser, OURS);
await browser.close();

for (const p of PAIRS) {
  const a = real[p.name], b = ours[p.name];
  console.log(`\n=== ${p.name} ===`);
  if (!a) { console.log(`  dev.to: NOT FOUND (${p.real}) -> inspect dev.to and fix "real" in PAIRS`); }
  if (!b) { console.log(`  ours:   NOT FOUND (${p.ours}) -> check the className in your code`); }
  if (!a || !b) continue;
  let diffs = 0;
  for (const prop of PROPS) {
    const same = a[prop] === b[prop];
    if (!same) diffs++;
    if (!same || showAll) {
      console.log(`  ${same ? '  ' : '❌'} ${prop.padEnd(22)} dev.to: ${a[prop]}`);
      console.log(`     ${''.padEnd(22)} ours:   ${b[prop]}`);
    }
  }
  if (diffs === 0) console.log('  ✅ everything matches');
}
console.log('\nScreenshots saved: measure-real.png, measure-ours.png');
