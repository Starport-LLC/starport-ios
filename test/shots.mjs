/** shots.mjs — capture onboarding + mnemonic + home screenshots as build evidence. */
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

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.wasm': 'application/wasm', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp4': 'video/mp4', '.txt': 'text/plain' };
const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const full = path.join(WWW, path.normalize(p));
  const info = await stat(full).catch(() => null);
  if (!info || !info.isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
  res.end(await readFile(full));
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });

const prefs = new Map();
await ctx.exposeFunction('__prefsKeys', () => [...prefs.keys()]);
await ctx.exposeFunction('__prefsGet', (k) => (prefs.has(k) ? prefs.get(k) : null));
await ctx.exposeFunction('__prefsSet', (k, v) => { prefs.set(k, v); });
await ctx.exposeFunction('__prefsRemove', (k) => { prefs.delete(k); });
await ctx.exposeFunction('__prefsClear', () => { prefs.clear(); });
// SecureVault mock (Keystore-backed at runtime) — separate Map for secrets.
const secure = new Map();
await ctx.exposeFunction('__secureKeys', () => [...secure.keys()]);
await ctx.exposeFunction('__secureGet', (k) => (secure.has(k) ? secure.get(k) : null));
await ctx.exposeFunction('__secureSet', (k, v) => { secure.set(k, v); });
await ctx.exposeFunction('__secureRemove', (k) => { secure.delete(k); });
await ctx.exposeFunction('__secureClear', () => { secure.clear(); });
await ctx.addInitScript(() => {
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
      SecureVault: {
        keys: async () => ({ keys: await window.__secureKeys() }),
        get: async ({ key }) => ({ value: await window.__secureGet(key) }),
        set: async ({ key, value }) => { await window.__secureSet(key, value); },
        remove: async ({ key }) => { await window.__secureRemove(key); },
        clear: async () => { await window.__secureClear(); },
        isAvailable: async () => ({ available: true }),
      },
    },
  };
});

const page = await ctx.newPage();
await page.route('**/*', (r) => (r.request().url().startsWith(base) || r.request().url().startsWith('data:')) ? r.continue() : r.abort());

await page.goto(base + '/index.html');
await page.waitForSelector('#create', { timeout: 30000 });
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(here, '..', 'evidence-01-onboarding.png') });

await page.click('#create');
await page.waitForSelector('.word', { timeout: 60000 });
await page.waitForTimeout(400);
const words = await page.$$eval('.word', (els) => els.map((e) => e.textContent.replace(/^\d+/, '').trim()));
await page.screenshot({ path: path.join(here, '..', 'evidence-02-mnemonic.png') });

await page.click('#wrote');
await page.waitForSelector('.quiz', { timeout: 15000 });
await page.waitForTimeout(200);
await page.screenshot({ path: path.join(here, '..', 'evidence-03-verify.png') });
const quizIdx = await page.$$eval('.quiz', (els) => els.map((e) => Number(e.dataset.i)));
for (let i = 0; i < quizIdx.length; i++) await page.fill(`.quiz >> nth=${i}`, words[quizIdx[i]]);
await page.click('#check');
await page.waitForSelector('#pw1', { timeout: 15000 });
await page.fill('#pw1', 'Starport-Test-123');
await page.fill('#pw2', 'Starport-Test-123');
await page.click('#save');
await page.waitForSelector('#rows', { timeout: 90000 });
await page.waitForFunction(() => document.querySelector('#total') && document.querySelector('#total').textContent !== '—', null, { timeout: 60000 });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(here, '..', 'evidence-04-home.png'), fullPage: true });

console.log('screenshots written');
await browser.close();
server.close();
