/**
 * wc-harness.mjs — desktop (Chromium) integration test for WalletConnect
 * wallet-side support. Runs the assembled www/ exactly like the app: chrome.*
 * shim + the wallet's REAL signer (background.js) + the WalletConnect module.
 *
 * What it proves (no relay needed — the relay handshake is exercised separately):
 *   - the shim's runtime bus actually delivers to background.js, and the whole
 *     provider pipeline (connect approval → grant → sign) runs on mobile;
 *   - a personal_sign routed through the bridge returns a signature that
 *     cryptographically RECOVERS to the wallet's EVM address;
 *   - rejecting the wallet's approval sheet signs NOTHING;
 *   - a locked wallet refuses to sign (4001) and does not open approval;
 *   - the WalletConnect namespace builder approves exactly what the signer
 *     supports and REJECTS unsupported required namespaces/chains/methods.
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { secp256k1 } from '@noble/curves/secp256k1';
import { keccak_256 } from '@noble/hashes/sha3';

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

let failures = 0;
const check = (name, cond, extra = '') => { console.log(`${cond ? '  ✅' : '  ❌'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) failures++; };

// personal_sign → recover the signing address from the 65-byte signature
function recoverPersonalSign(msgHex, sigHex) {
  const sig = sigHex.startsWith('0x') ? sigHex.slice(2) : sigHex;
  const r = sig.slice(0, 64), s = sig.slice(64, 128), v = parseInt(sig.slice(128, 130), 16);
  const rec = v >= 27 ? v - 27 : v;
  const msg = Buffer.from(msgHex.replace(/^0x/, ''), 'hex');
  const prefixed = Buffer.concat([Buffer.from(`\x19Ethereum Signed Message:\n${msg.length}`), msg]);
  const hash = keccak_256(prefixed);
  const point = secp256k1.Signature.fromCompact(r + s).addRecoveryBit(rec).recoverPublicKey(hash);
  const pub = Buffer.from(point.toRawBytes(false)); // 0x04 || X || Y
  const addr = keccak_256(pub.subarray(1)).slice(-20);
  return '0x' + Buffer.from(addr).toString('hex');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PW = 'Starport-Test-123';

async function main() {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  console.log('static server:', base);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const prefs = new Map(), secure = new Map();
  for (const [ns, m] of [['prefs', prefs], ['secure', secure]]) {
    await context.exposeFunction(`__${ns}Keys`, () => [...m.keys()]);
    await context.exposeFunction(`__${ns}Get`, (k) => (m.has(k) ? m.get(k) : null));
    await context.exposeFunction(`__${ns}Set`, (k, v) => { m.set(k, v); });
    await context.exposeFunction(`__${ns}Remove`, (k) => { m.delete(k); });
    await context.exposeFunction(`__${ns}Clear`, () => { m.clear(); });
  }
  await context.addInitScript(() => {
    window.Capacitor = {
      isNativePlatform: () => true, getPlatform: () => 'android',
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

  const page = await context.newPage();
  const pageErrors = [], consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => {
    const t = m.text();
    if (m.type() === 'error' && !/Failed to fetch|net::ERR|ERR_FAILED/.test(t)) consoleErrors.push(t);
  });
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
    return route.abort();
  });

  // =====================================================================
  console.log('\n[1] Load app + modules');
  await page.goto(base + '/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#root') && !/Loading/.test(document.querySelector('#root').textContent), null, { timeout: 30000 });
  await page.waitForSelector('#create', { timeout: 15000 });
  check('shim installed', await page.evaluate(() => !!(window.chrome && window.chrome.__starportMobileShim)));
  check('provider bridge present', await page.evaluate(() => !!(window.chrome.__starport && window.chrome.__starport.sendProviderRequest)));
  // background.js is ~8 MB and loads after the popup — wait for its listener.
  const signerReady = await page.waitForFunction(() => window.__starportBus && window.__starportBus.listeners.length > 0, null, { timeout: 30000 }).then(() => true).catch(() => false);
  check('background.js signer loaded + listening on the message bus', signerReady,
    await page.evaluate(() => 'listeners=' + (window.__starportBus ? window.__starportBus.listeners.length : 'none')));
  check('WalletConnect module loaded', await page.evaluate(() => !!(window.__StarportWalletConnect && window.__StarportWalletConnect.version)));
  check('“Connect dApp” button injected', await page.evaluate(() => !!document.getElementById('starport-wc-fab')));
  check('no uncaught page errors on load', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));

  // =====================================================================
  console.log('\n[2] Create a disposable wallet → Home');
  await page.click('#create');
  await page.waitForSelector('.word', { timeout: 60000 });
  const words = await page.$$eval('.word', (els) => els.map((e) => e.textContent.replace(/^\d+/, '').trim()));
  await page.click('#wrote');
  await page.waitForSelector('.quiz', { timeout: 15000 });
  const idxs = await page.$$eval('.quiz', (els) => els.map((e) => Number(e.dataset.i)));
  for (let i = 0; i < idxs.length; i++) {
    await page.evaluate(({ i, w }) => { const e = document.querySelectorAll('.quiz')[i]; e.value = w; e.dispatchEvent(new Event('input', { bubbles: true })); }, { i, w: words[idxs[i]] });
  }
  await page.click('#check');
  await page.waitForSelector('#pw1', { timeout: 20000 });
  await page.evaluate((pw) => { document.getElementById('pw1').value = pw; document.getElementById('pw2').value = pw; document.getElementById('save').click(); }, PW);
  await page.waitForSelector('#rows', { timeout: 120000 });
  check('wallet created + Home rendered', true);

  const origin = 'https://dapp.example';
  const url = 'https://dapp.example/app';

  // find an OPEN approval sheet iframe (one currently showing an answer button)
  async function findSheetFrame(timeoutMs = 40000) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeoutMs) {
      for (const fr of page.frames()) {
        if (!/approval\.html/.test(fr.url())) continue;
        const has = await fr.evaluate(() => {
          const a = document.getElementById('approve');
          return !!(a && !a.disabled && document.getElementById('reject'));
        }).catch(() => false);
        if (has) return fr;
      }
      await sleep(200);
    }
    return null;
  }
  async function answerSheet(approve, timeoutMs = 40000) {
    const fr = await findSheetFrame(timeoutMs);
    if (!fr) return null;
    const shown = await fr.evaluate(() => ({
      origin: document.body.innerText.match(/https?:\/\/[^\s]+/)?.[0] || null,
      text: document.body.innerText.slice(0, 400),
    })).catch(() => ({}));
    await fr.click(approve ? '#approve' : '#reject');
    return shown;
  }

  // helper: fire a provider request and, if an approval sheet opens, answer it
  async function providerRequest(fields, { approve = null, timeoutMs = 40000 } = {}) {
    const p = page.evaluate((f) => window.chrome.__starport.sendProviderRequest(f), fields);
    if (approve !== null) {
      const shown = await answerSheet(approve, timeoutMs);
      if (shown === null) return { __noSheet: true };
    }
    return Promise.race([p, sleep(timeoutMs + 5000).then(() => ({ __timeout: true }))]);
  }

  // =====================================================================
  console.log('\n[3] Connect (eth_requestAccounts) → wallet approval sheet → grant');
  const conn = await providerRequest({ url, origin, tabId: 7, chain: 'evm', method: 'eth_requestAccounts', params: [] }, { approve: true });
  const evmAddress = conn && conn.result && conn.result[0];
  check('connect approved → EVM address returned', /^0x[0-9a-fA-F]{40}$/.test(evmAddress || ''), evmAddress);
  const grant = await page.evaluate(() => chrome.storage.local.get('starport_origin_grants'));
  check('origin grant recorded by the signer', !!(grant.starport_origin_grants && grant.starport_origin_grants['https://dapp.example']?.evm));

  // =====================================================================
  console.log('\n[4] personal_sign → approve → signature recovers to the wallet address');
  const msgText = 'Starport WalletConnect test message';
  const msgHex = '0x' + Buffer.from(msgText, 'utf8').toString('hex');
  const sigRes = await providerRequest({ url, origin, tabId: 7, chain: 'evm', method: 'personal_sign', params: [msgHex, evmAddress] }, { approve: true });
  const sig = sigRes && sigRes.result;
  check('personal_sign returned a 65-byte signature', typeof sig === 'string' && /^0x[0-9a-fA-F]{130}$/.test(sig), sig && sig.slice(0, 20) + '…');
  if (sig && /^0x[0-9a-fA-F]{130}$/.test(sig)) {
    const recovered = recoverPersonalSign(msgHex, sig);
    check('signature cryptographically recovers to the wallet address', recovered.toLowerCase() === (evmAddress || '').toLowerCase(), recovered);
  }

  // =====================================================================
  console.log('\n[5] personal_sign → REJECT → nothing is signed');
  const rej = await providerRequest({ url, origin, tabId: 7, chain: 'evm', method: 'personal_sign', params: [msgHex, evmAddress] }, { approve: false });
  check('reject → 4001 user rejected (no signature)', rej && rej.error && rej.error.code === 4001, JSON.stringify(rej));

  // =====================================================================
  console.log('\n[6] Locked wallet → refuses to sign, no approval sheet');
  // Lock through the wallet's own path (session clears → onChanged → lock screen),
  // then also clear the memory session defensively.
  await page.evaluate(() => chrome.runtime.sendMessage({ type: 'LOCK' }));
  await page.evaluate(() => chrome.storage.session.remove('starport_session'));
  await page.waitForSelector('#go', { timeout: 15000 }).catch(() => {});
  await sleep(300);
  const locked = await providerRequest({ url, origin, tabId: 7, chain: 'evm', method: 'personal_sign', params: [msgHex, evmAddress] }, { approve: null });
  check('locked → 4001 (refused, no signature)', locked && locked.error && locked.error.code === 4001, JSON.stringify(locked));
  const noSheet = await page.evaluate(() => document.querySelectorAll('#starport-window-host iframe').length === 0);
  check('locked → approval sheet never opened', noSheet);
  check('approval overlays are removed after each decision', await page.evaluate(() => document.querySelectorAll('#starport-window-host iframe').length === 0));

  // restore the unlocked session for namespace checks (re-unlock via UI)
  await page.waitForSelector('#go', { timeout: 10000 }).catch(() => {});
  await page.evaluate((pw) => { const e = document.getElementById('pw'); if (e) { e.value = pw; document.getElementById('go').click(); } }, PW);
  await page.waitForSelector('#rows', { timeout: 60000 }).catch(() => {});

  // =====================================================================
  console.log('\n[7] WalletConnect namespace builder (conservative + correct)');
  const nsGood = await page.evaluate((addr) => {
    const proposal = { requiredNamespaces: { eip155: { chains: ['eip155:1', 'eip155:8453'], methods: ['personal_sign', 'eth_sendTransaction'], events: ['accountsChanged'] } } };
    return window.__StarportWalletConnect.buildNamespaces(proposal, addr);
  }, evmAddress);
  check('approves required chains/methods', nsGood && nsGood.ok === true);
  check('declares the wallet address on each chain', nsGood && nsGood.namespaces.eip155.accounts.every((a) => a.endsWith(evmAddress)), JSON.stringify(nsGood.namespaces.eip155.accounts));
  check('does NOT advertise unimplemented methods (no eth_signTransaction)', nsGood && !nsGood.namespaces.eip155.methods.includes('eth_signTransaction'));
  check('advertises only implemented methods', nsGood && nsGood.namespaces.eip155.methods.every((m) => ['personal_sign','eth_signTypedData_v4','eth_sendTransaction','eth_accounts','eth_requestAccounts','eth_chainId','wallet_switchEthereumChain','wallet_addEthereumChain'].includes(m)));
  const nsBadChain = await page.evaluate((addr) => window.__StarportWalletConnect.buildNamespaces({ requiredNamespaces: { eip155: { chains: ['eip155:7777'], methods: ['personal_sign'], events: [] } } }, addr), evmAddress);
  check('REJECTS unsupported required chain', nsBadChain && nsBadChain.ok === false, nsBadChain && nsBadChain.reason);
  const nsBadMethod = await page.evaluate((addr) => window.__StarportWalletConnect.buildNamespaces({ requiredNamespaces: { eip155: { chains: ['eip155:1'], methods: ['eth_signTransaction'], events: [] } } }, addr), evmAddress);
  check('REJECTS unsupported required method', nsBadMethod && nsBadMethod.ok === false, nsBadMethod && nsBadMethod.reason);
  const nsBadNs = await page.evaluate((addr) => window.__StarportWalletConnect.buildNamespaces({ requiredNamespaces: { solana: { chains: ['solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'], methods: ['solana_signMessage'], events: [] } } }, addr), evmAddress);
  check('REJECTS a namespace the wallet does not advertise yet (solana)', nsBadNs && nsBadNs.ok === false, nsBadNs && nsBadNs.reason);

  // =====================================================================
  console.log('\n[8] WC session_request → provider mapping (approve + reject + locked)');
  const runRequest = async (params, approve) => {
    const p = page.evaluate(async ({ url, params }) => {
      const WC = window.__StarportWalletConnect;
      const calls = [];
      WC.client = { session: { get: () => ({ topic: 't1', peer: { metadata: { name: 'Test dApp', url } }, namespaces: {} }) } };
      WC._handlers.respond = (args) => { calls.push(args); return Promise.resolve(); };
      await WC._onRequest({ id: 42, topic: 't1', params });
      return calls;
    }, { url, params });
    if (approve !== null) {
      const shown = await answerSheet(approve);
      if (shown === null) return { __noSheet: true };
    }
    return p;
  };
  const mapped = await runRequest({ chainId: 'eip155:1', request: { method: 'personal_sign', params: [msgHex, evmAddress] } }, true);
  const mappedResp = mapped[0] && mapped[0].response;
  check('WC request → signs and responds with a signature to the dApp', !!(mappedResp && /^0x[0-9a-fA-F]{130}$/.test(mappedResp.result || '')), JSON.stringify(mappedResp).slice(0, 100));
  if (mappedResp && mappedResp.result) {
    check('WC response signature recovers to the wallet address', recoverPersonalSign(msgHex, mappedResp.result).toLowerCase() === (evmAddress || '').toLowerCase());
  }
  const mappedRej = await runRequest({ chainId: 'eip155:1', request: { method: 'personal_sign', params: [msgHex, evmAddress] } }, false);
  const mappedRejResp = mappedRej[0] && mappedRej[0].response;
  check('WC request → reject → error response (code 4001), no signature', !!(mappedRejResp && mappedRejResp.error && mappedRejResp.error.code === 4001), JSON.stringify(mappedRejResp).slice(0, 120));

  // =====================================================================
  console.log('\n[9] Session proposal approval UI (approve + reject)');
  const propApprove = (async () => page.evaluate(async (url) => {
    const WC = window.__StarportWalletConnect;
    const cap = {};
    WC.client = { session: { get: () => ({}) }, approveSession: async (a) => { cap.approved = a; return { topic: 'tA' }; }, rejectSession: async (a) => { cap.rejected = a; return true; } };
    const topic = await WC._onProposal({ id: 99, params: { proposer: { metadata: { name: 'Example Swap', url, description: 'swap', icons: [] } }, requiredNamespaces: { eip155: { chains: ['eip155:1'], methods: ['personal_sign', 'eth_sendTransaction'], events: ['accountsChanged'] } } } });
    cap.topic = topic;
    return cap;
  }, 'https://swap.example'))();
  // the connection-request sheet is our own DOM
  await page.waitForSelector('#starport-wc-decision', { timeout: 15000 });
  const propShown = await page.evaluate(() => document.getElementById('starport-wc-decision').innerText);
  check('proposal sheet shows the dApp name + chains + methods', /Example Swap/.test(propShown) && /eip155:1/.test(propShown) && /personal_sign/.test(propShown));
  await page.click('#swc-dec-approve');
  const capA = await propApprove;
  check('proposal approved → session namespaces include the wallet address', !!(capA.approved && capA.approved.namespaces.eip155.accounts.some((a) => a.endsWith(evmAddress))));
  const grantA = await page.evaluate((o) => chrome.storage.local.get('starport_origin_grants').then((r) => !!(r.starport_origin_grants || {})[o]?.evm), 'https://swap.example');
  check('approved proposal keeps the origin grant', grantA);

  const propReject = (async () => page.evaluate(async (url) => {
    const WC = window.__StarportWalletConnect;
    const cap = {};
    WC.client = { session: { get: () => ({}) }, approveSession: async (a) => { cap.approved = a; return { topic: 'tB' }; }, rejectSession: async (a) => { cap.rejected = a; return true; } };
    await WC._onProposal({ id: 100, params: { proposer: { metadata: { name: 'Sketchy dApp', url, description: '', icons: [] } }, requiredNamespaces: { eip155: { chains: ['eip155:1'], methods: ['personal_sign'], events: [] } } } });
    return cap;
  }, 'https://sketchy.example'))();
  await page.waitForSelector('#starport-wc-decision', { timeout: 15000 });
  await page.click('#swc-dec-reject');
  const capR = await propReject;
  check('rejected proposal → rejectSession called, no approve', !!capR.rejected && !capR.approved);
  const grantR = await page.evaluate((o) => chrome.storage.local.get('starport_origin_grants').then((r) => !!(r.starport_origin_grants || {})[o]), 'https://sketchy.example');
  check('rejected proposal → origin grant revoked (not left connected)', !grantR);

  console.log(`\n${failures === 0 ? '✅ WC HARNESS PASSED' : `❌ ${failures} CHECK(S) FAILED`}`);
  await browser.close();
  server.close();
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('harness error:', e); process.exit(2); });
