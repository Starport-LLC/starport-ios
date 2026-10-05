/**
 * smoke.mjs — runs the assembled Capacitor web layer (www/) in Chromium and
 * exercises the wallet end-to-end through the chrome.* shim.
 *
 * What it proves:
 *   - index.html loads with NO uncaught page errors and the shim installs.
 *   - CREATE: a fresh BIP-39 wallet is generated, quiz-verified, password-
 *     encrypted, and the Home (multi-chain asset list) renders.
 *   - PERSISTENCE via chrome.storage.local -> (mock) @capacitor/preferences:
 *     after wiping the WebView localStorage cache, a reload still finds the
 *     vault (i.e. data survived through the Preferences backend, not the cache).
 *   - LOCK/UNLOCK: reload shows the unlock screen; the password unlocks again.
 *   - IMPORT: an existing mnemonic can be imported to Home.
 *
 * The mock Preferences is backed by a Map in THIS node process, so it survives
 * page reloads and is independent of the page's localStorage — a faithful stand
 * in for Android SharedPreferences.
 *
 * External network is blocked (deterministic, offline-safe). Balances may be
 * zero/error; the assertion is "renders without crashing", not "shows a price".
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const WWW = path.resolve(here, '..', 'www');
const EXT = path.resolve(here, '..', '..', 'starport-extension');
const require = createRequire(path.join(EXT, 'package.json'));
const { chromium } = require('playwright');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2',
  '.d.ts': 'text/plain',
};

const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/' || p === '') p = '/index.html';
    const full = path.join(WWW, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
    if (!full.startsWith(WWW)) { res.writeHead(403); return res.end(); }
    const info = await stat(full).catch(() => null);
    if (!info || !info.isFile()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Content-Length': info.size });
    res.end(await readFile(full));
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});

const log = (...a) => console.log(...a);
let failures = 0;
function check(name, cond, extra = '') { log(`${cond ? '  ✅' : '  ❌'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) failures++; }

async function main() {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  log(`static server: ${base}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 412, height: 915 } });

  // ---- mock @capacitor/preferences (Node-backed => survives reloads) --------
  const prefs = new Map();
  await context.exposeFunction('__prefsKeys', () => [...prefs.keys()]);
  await context.exposeFunction('__prefsGet', (k) => (prefs.has(k) ? prefs.get(k) : null));
  await context.exposeFunction('__prefsSet', (k, v) => { prefs.set(k, v); });
  await context.exposeFunction('__prefsRemove', (k) => { prefs.delete(k); });
  await context.exposeFunction('__prefsClear', () => { prefs.clear(); });

  await context.addInitScript(() => {
    window.Capacitor = {
      isNativePlatform: () => true,
      getPlatform: () => 'android',
      Plugins: {
        Preferences: {
          keys: async () => ({ keys: await window.__prefsKeys() }),
          get: async ({ key }) => ({ value: await window.__prefsGet(key) }),
          set: async ({ key, value }) => { await window.__prefsSet(key, value); },
          remove: async ({ key }) => { await window.__prefsRemove(key); },
          clear: async () => { await window.__prefsClear(); },
        },
      },
    };
  });

  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

  // block all off-origin network (RPCs) — deterministic + offline
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
    return route.abort();
  });

  // ======================================================================
  log('\n[1] Load app');
  await page.goto(base + '/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root') && !/Loading/.test(document.querySelector('#root').textContent), null, { timeout: 30000 });
  await page.waitForSelector('#create', { timeout: 15000 });
  check('shim installed (window.chrome.storage.local present)', await page.evaluate(() => !!(window.chrome && window.chrome.storage && window.chrome.storage.local && window.chrome.__starportMobileShim)));
  check('onboarding rendered (create/import)', await page.isVisible('#create') && await page.isVisible('#import'));
  check('no uncaught page errors on load', pageErrors.length === 0, pageErrors.join(' | '));

  // ======================================================================
  log('\n[2] CREATE wallet (BIP-39 -> quiz -> password -> Home)');
  await page.click('#create');
  await page.waitForSelector('.word', { timeout: 60000 }); // engine (wallet-core wasm) must init
  const words = await page.$$eval('.word', (els) => els.map((e) => e.textContent.replace(/^\d+/, '').trim()));
  check('mnemonic shown', words.length >= 12, `${words.length} words`);
  await page.click('#wrote');

  await page.waitForSelector('.quiz', { timeout: 15000 });
  const quizIdx = await page.$$eval('.quiz', (els) => els.map((e) => Number(e.dataset.i)));
  for (let i = 0; i < quizIdx.length; i++) {
    await page.fill(`.quiz >> nth=${i}`, words[quizIdx[i]]);
  }
  await page.click('#check');

  await page.waitForSelector('#pw1', { timeout: 15000 });
  const PW = 'Starport-Test-123';
  await page.fill('#pw1', PW);
  await page.fill('#pw2', PW);
  await page.click('#save');

  // PBKDF2 600k + address derivation (all chains via wasm) — allow time
  await page.waitForSelector('#rows', { timeout: 90000 });
  await page.waitForFunction(() => document.querySelector('#total') && document.querySelector('#total').textContent !== '—', null, { timeout: 60000 });
  const total = await page.textContent('#total');
  const rowCount = await page.$$eval('#rows .brow, #rows [class*=brow]', (e) => e.length).catch(() => 0);
  check('Home rendered with a total', total != null && total.trim().length > 0, `total="${(total || '').trim()}"`);
  check('multi-chain asset list rendered (no crash)', rowCount > 0, `${rowCount} rows`);
  check('prefs backend received the vault', prefs.has('starport_vault'), `prefs keys: ${[...prefs.keys()].join(',')}`);
  check('no page errors during create', pageErrors.length === 0, pageErrors.join(' | '));

  // ======================================================================
  log('\n[3] PERSISTENCE via Preferences (wipe WebView localStorage cache, reload)');
  await page.evaluate(() => localStorage.clear());
  check('localStorage cache actually cleared', await page.evaluate(() => Object.keys(localStorage).length === 0));
  pageErrors.length = 0;
  await page.reload({ waitUntil: 'load' });
  // vault must be re-hydrated from the Preferences backend -> unlock screen, not onboarding
  await page.waitForSelector('#go, #create', { timeout: 30000 });
  const isUnlock = await page.isVisible('#go');
  check('vault survived localStorage wipe (hydrated from Preferences)', isUnlock, isUnlock ? 'unlock screen' : 'fell back to onboarding');
  check('no page errors after preferences-hydrate reload', pageErrors.length === 0, pageErrors.join(' | '));

  // ======================================================================
  log('\n[4] UNLOCK with password -> Home');
  if (isUnlock) {
    await page.fill('#pw', PW);
    await page.click('#go');
    await page.waitForSelector('#rows', { timeout: 90000 });
    check('unlock re-derives and shows Home', await page.isVisible('#rows'));
  }

  // ======================================================================
  log('\n[5] IMPORT an existing mnemonic -> Home');
  // Fresh context: clear both stores so onboarding shows again
  prefs.clear();
  await page.evaluate(() => localStorage.clear());
  pageErrors.length = 0;
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#import', { timeout: 30000 });
  await page.click('#import');
  await page.waitForSelector('#phrase', { timeout: 15000 });
  await page.fill('#phrase', words.join(' '));
  await page.click('#next');
  await page.waitForSelector('#pw1', { timeout: 20000 });
  await page.fill('#pw1', PW);
  await page.fill('#pw2', PW);
  await page.click('#save');
  await page.waitForSelector('#rows', { timeout: 90000 });
  check('import produced Home', await page.isVisible('#rows'));
  check('no page errors during import', pageErrors.length === 0, pageErrors.join(' | '));

  // ======================================================================
  log('\n[6] Console diagnostics');
  const meaningful = consoleErrors.filter((t) => !/Failed to load resource|net::ERR|Aborted|ERR_FAILED|NetworkError|blocked/i.test(t));
  log(`  console.error lines: ${consoleErrors.length} (${meaningful.length} non-network)`);
  meaningful.slice(0, 8).forEach((t) => log(`    • ${t.slice(0, 160)}`));

  await browser.close();
  server.close();

  log(`\n${failures === 0 ? '✅ ALL CHECKS PASSED' : `❌ ${failures} CHECK(S) FAILED`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('harness error:', e); try { server.close(); } catch {} process.exit(2); });
