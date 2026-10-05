/**
 * wc-emulator-verify.mjs — on-device verification of WalletConnect wallet-side
 * support, driven over CDP against the installed APK (Android 14 emulator).
 *
 * Requires: emulator running, the NEW apk installed + launched, and
 *   adb forward tcp:9222 localabstract:webview_devtools_remote_<pid>
 * (see run-wc-verify.sh). FLAG_SECURE blocks `adb screencap`, so evidence is
 * captured via CDP Page.captureScreenshot (works on-device).
 *
 * Proven here (real WebView, real Android Keystore, real signing):
 *   - background.js signer reaches the shim bus; provider bridging works on-device
 *   - connect approval sheet renders (screenshot) → approve → address + grant
 *   - personal_sign sheet renders the payload (screenshot) → approve → signature
 *     cryptographically recovers to the wallet address
 *   - reject → 4001, no signature
 *   - locked wallet → 4001, no sheet
 *   - WalletConnect namespace builder: conservative + rejects unsupported
 *   - WC session_request → provider mapping (approve/reject) with the wallet's UI
 *   - the "Connect dApp" UI renders on-device
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listTargets, CDP, evalJS, capture } from './cdp.mjs';
import { secp256k1 } from '@noble/curves/secp256k1';
import { keccak_256 } from '@noble/hashes/sha3';

const here = path.dirname(fileURLToPath(import.meta.url));
const EVID = path.resolve(here, '..', 'emulator-evidence', 'wc');
fs.mkdirSync(EVID, { recursive: true });
const PW = 'Starport-Test-123';

let failures = 0;
const results = [];
function ok(name, cond, extra = '') {
  results.push({ name, pass: !!cond, extra });
  console.log(`${cond ? '  ✅' : '  ❌'} ${name}${extra ? ' — ' + extra : ''}`);
  if (!cond) failures++;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function shot(cdp, name) {
  const buf = await capture(cdp);
  fs.writeFileSync(path.join(EVID, name), buf);
  console.log(`  📸 ${name} (${buf.length} bytes)`);
}
async function tap(cdp, x, y) {
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(80);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
async function waitFor(cdp, expr, timeout = 30000, poll = 300) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evalJS(cdp, expr)) return true; } catch (e) {}
    await sleep(poll);
  }
  return false;
}
// absolute coords of a button inside a same-origin child frame (the approval sheet)
async function frameButtonPoint(cdp, which) {
  return evalJS(cdp, `(()=>{
    const f=document.querySelector('#starport-window-host iframe'); if(!f) return null;
    const d=f.contentWindow.document; const b=d.getElementById(${JSON.stringify(which)});
    if(!b||b.disabled) return null;
    const fr=f.getBoundingClientRect(), br=b.getBoundingClientRect();
    return { x:Math.round(fr.x+br.x+br.width/2), y:Math.round(fr.y+br.y+br.height/2) };
  })()`);
}
async function waitSheetText(cdp, needle, timeout = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const txt = await evalJS(cdp, `(()=>{const f=document.querySelector('#starport-window-host iframe');return f?f.contentWindow.document.body.innerText:''})()`).catch(() => '');
    if (txt && txt.indexOf(needle) >= 0) return txt;
    await sleep(250);
  }
  return await evalJS(cdp, `(()=>{const f=document.querySelector('#starport-window-host iframe');return f?f.contentWindow.document.body.innerText:''})()`).catch(() => '');
}
async function answerSheet(cdp, approve, timeout = 45000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const pt = await frameButtonPoint(cdp, approve ? 'approve' : 'reject').catch(() => null);
    if (pt) { await tap(cdp, pt.x, pt.y); return true; }
    await sleep(300);
  }
  return false;
}
async function providerRequest(cdp, fields, { approve = null, timeout = 60000 } = {}) {
  const p = evalJS(cdp, `window.chrome.__starport.sendProviderRequest(${JSON.stringify(fields)})`, { awaitPromise: true });
  if (approve !== null) {
    const okSheet = await answerSheet(cdp, approve, timeout);
    if (!okSheet) return { __noSheet: true };
  }
  return Promise.race([p, sleep(timeout + 5000).then(() => ({ __timeout: true }))]).catch((e) => ({ __err: String(e) }));
}

function recoverPersonalSign(msgHex, sigHex) {
  const sig = sigHex.replace(/^0x/, '');
  const r = sig.slice(0, 64), s = sig.slice(64, 128), v = parseInt(sig.slice(128, 130), 16);
  const rec = v >= 27 ? v - 27 : v;
  const msg = Buffer.from(msgHex.replace(/^0x/, ''), 'hex');
  const prefixed = Buffer.concat([Buffer.from(`\x19Ethereum Signed Message:\n${msg.length}`), msg]);
  const hash = keccak_256(prefixed);
  const point = secp256k1.Signature.fromCompact(r + s).addRecoveryBit(rec).recoverPublicKey(hash);
  const pub = Buffer.from(point.toRawBytes(false));
  return '0x' + Buffer.from(keccak_256(pub.subarray(1)).slice(-20)).toString('hex');
}

async function main() {
  const targets = await listTargets(9222);
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('no CDP page target — app running + forwarded?');
  const cdp = await CDP.connect(page.webSocketDebuggerUrl);
  cdp.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') console.log('   [page-error]', JSON.stringify(m.params.exceptionDetails).slice(0, 200));
  });
  await cdp.send('Runtime.enable');
  await cdp.send('Page.enable');

  // ===================================================================
  console.log('\n[1] Bootstrap — shim + real signer + WalletConnect module');
  ok('chrome.* shim installed', await evalJS(cdp, '!!(window.chrome && window.chrome.__starportMobileShim)'));
  ok('provider bridge present', await evalJS(cdp, '!!(window.chrome.__starport && window.chrome.__starport.sendProviderRequest)'));
  const signerReady = await waitFor(cdp, 'window.__starportBus && window.__starportBus.listeners.length > 0', 30000, 400);
  ok('background.js signer listening on the message bus', signerReady,
     await evalJS(cdp, 'window.__starportBus ? "listeners="+window.__starportBus.listeners.length : "none"'));
  ok('WalletConnect module loaded', await evalJS(cdp, '!!(window.__StarportWalletConnect && window.__StarportWalletConnect.version)'));
  ok('“Connect dApp” button injected into the wallet UI', await evalJS(cdp, '!!document.getElementById("starport-wc-fab")'));

  // ===================================================================
  console.log('\n[2] Wallet ready (create fresh, or unlock)');
  const onboard = await evalJS(cdp, '!!document.getElementById("create")');
  if (onboard) {
    console.log('   creating a fresh disposable wallet…');
    await evalJS(cdp, 'document.getElementById("create").click()');
    await waitFor(cdp, 'document.querySelectorAll(".word").length>0', 60000);
    const words = await evalJS(cdp, 'Array.from(document.querySelectorAll(".word")).map(e=>e.textContent.replace(/^\\d+/,"").trim())');
    ok('mnemonic shown', words && words.length >= 12, `${words && words.length} words`);
    await evalJS(cdp, 'document.getElementById("wrote").click()');
    await waitFor(cdp, 'document.querySelectorAll(".quiz").length>0', 15000);
    const idx = await evalJS(cdp, 'Array.from(document.querySelectorAll(".quiz")).map(e=>Number(e.dataset.i))');
    for (let i = 0; i < idx.length; i++) {
      await evalJS(cdp, `(()=>{const e=document.querySelectorAll(".quiz")[${i}];e.value=${JSON.stringify(words[idx[i]])};e.dispatchEvent(new Event("input",{bubbles:true}));return true;})()`);
    }
    await evalJS(cdp, 'document.getElementById("check").click()');
    await waitFor(cdp, '!!document.getElementById("pw1")', 20000);
    await evalJS(cdp, `(()=>{document.getElementById("pw1").value=${JSON.stringify(PW)};document.getElementById("pw2").value=${JSON.stringify(PW)};document.getElementById("save").click();return true;})()`);
  } else if (await evalJS(cdp, '!!document.getElementById("go")')) {
    await evalJS(cdp, `(()=>{document.getElementById("pw").value=${JSON.stringify(PW)};document.getElementById("go").click();return true;})()`);
  }
  const homeOk = await waitFor(cdp, '!!document.querySelector("#rows")', 120000, 700);
  ok('wallet Home rendered', homeOk);
  await shot(cdp, '01-home.png');

  // ===================================================================
  console.log('\n[3] “Connect dApp” screen renders on-device');
  await evalJS(cdp, 'document.getElementById("starport-wc-fab").click()');
  const sheet = await waitFor(cdp, '!!document.getElementById("starport-wc-sheet") && /Connect dApp/.test(document.getElementById("starport-wc-sheet").textContent)', 8000, 200);
  ok('Connect dApp sheet opens', sheet);
  await shot(cdp, '02-connect-dapp-sheet.png');
  // invalid URI must be rejected by the module (not silently)
  const badUri = await evalJS(cdp, `(async()=>{try{await window.__StarportWalletConnect.pair('not-a-uri');return 'no-error'}catch(e){return e.message}})()`, { awaitPromise: true });
  ok('pair() rejects a non-wc URI', /WalletConnect URI/.test(badUri), badUri);

  // try initialising the WalletConnect SDK (offline-safe: no relay traffic unless pairing)
  await evalJS(cdp, `chrome.storage.local.set({starport_wc_project_id:'emulator-test-project-id'})`, { awaitPromise: true });
  const initRes = await evalJS(cdp, `(async()=>{try{await window.__StarportWalletConnect.init('emulator-test-project-id');return {ok:true,n:window.__StarportWalletConnect.sessions().length}}catch(e){return {ok:false,err:String(e.message||e)}}})()`, { awaitPromise: true });
  console.log('   WC init:', JSON.stringify(initRes));
  ok('WalletConnect SignClient initialises', initRes && initRes.ok === true, initRes && initRes.err);
  // re-render with the client so the pair-URI UI is shown, screenshot it, then close
  await evalJS(cdp, `window.__StarportWalletConnect.openUI()`);
  await sleep(300);
  const pairUi = await evalJS(cdp, '(()=>{const s=document.getElementById("starport-wc-sheet");return s?!!s.querySelector("#swc-uri")&&!!s.querySelector("#swc-pair"):false})()');
  ok('Connect dApp sheet shows the paste-URI pairing UI', pairUi);
  await shot(cdp, '02b-connect-dapp-pair-ui.png');
  await evalJS(cdp, `window.__StarportWalletConnect.closeUI()`);
  await sleep(300);
  ok('Connect dApp sheet closes', await evalJS(cdp, '(()=>{const s=document.getElementById("starport-wc-sheet");return !s||s.style.display==="none"})()'));

  // ===================================================================
  console.log('\n[4] Connect approval sheet on-device (eth_requestAccounts)');
  const origin = 'https://dapp.example';
  const url = 'https://dapp.example/app';
  const connP = providerRequest(cdp, { url, origin, tabId: 7, chain: 'evm', method: 'eth_requestAccounts', params: [] }, { approve: null });
  // capture the sheet BEFORE answering, as evidence
  const sheetUp = await waitFor(cdp, '!!document.querySelector("#starport-window-host iframe")', 20000, 250);
  ok('approval overlay opened in the WebView', sheetUp);
  const sheetShowsOrigin = await waitSheetText(cdp, 'dapp.example');
  ok('sheet shows the dApp origin', /dapp\.example/.test(sheetShowsOrigin || ''), (sheetShowsOrigin || '').replace(/\n/g, ' ').slice(0, 80));
  await shot(cdp, '03-connect-approval-sheet.png');
  await answerSheet(cdp, true);
  const conn = await connP;
  const evmAddress = conn && conn.result && conn.result[0];
  ok('connect approved → EVM address returned', /^0x[0-9a-fA-F]{40}$/.test(evmAddress || ''), evmAddress);
  const grant = await evalJS(cdp, `chrome.storage.local.get('starport_origin_grants')`, { awaitPromise: true });
  ok('origin grant recorded by the signer', !!(grant && grant.starport_origin_grants && grant.starport_origin_grants[origin]?.evm));
  ok('overlay removed after decision', await evalJS(cdp, 'document.querySelectorAll("#starport-window-host iframe").length===0'));

  // ===================================================================
  console.log('\n[5] personal_sign on-device → approve → real signature');
  const msgText = 'Starport mobile WalletConnect on-device test';
  const msgHex = '0x' + Buffer.from(msgText, 'utf8').toString('hex');
  const sigP = providerRequest(cdp, { url, origin, tabId: 7, chain: 'evm', method: 'personal_sign', params: [msgHex, evmAddress] }, { approve: null });
  await waitFor(cdp, '!!document.querySelector("#starport-window-host iframe")', 20000, 250);
  const signSheetText = await waitSheetText(cdp, 'Starport mobile WalletConnect on-device test');
  ok('sign sheet shows the payload', /Starport mobile WalletConnect on-device test/.test(signSheetText || ''), (signSheetText || '').replace(/\n/g, ' ').slice(0, 70));
  await shot(cdp, '04-personal-sign-sheet.png');
  await answerSheet(cdp, true);
  const sigRes = await sigP;
  const sig = sigRes && sigRes.result;
  ok('personal_sign returned a 65-byte signature', typeof sig === 'string' && /^0x[0-9a-fA-F]{130}$/.test(sig), sig && sig.slice(0, 22) + '…');
  if (sig && /^0x[0-9a-fA-F]{130}$/.test(sig)) {
    const rec = recoverPersonalSign(msgHex, sig);
    ok('signature recovers to the wallet address (real key, real sign)', rec.toLowerCase() === (evmAddress || '').toLowerCase(), rec);
  }

  // ===================================================================
  console.log('\n[6] Reject → no signature');
  const rej = await providerRequest(cdp, { url, origin, tabId: 7, chain: 'evm', method: 'personal_sign', params: [msgHex, evmAddress] }, { approve: false });
  ok('reject → 4001, no signature', !!(rej && rej.error && rej.error.code === 4001), JSON.stringify(rej).slice(0, 90));

  // ===================================================================
  console.log('\n[7] Locked wallet → refuses to sign, no sheet');
  await evalJS(cdp, `chrome.runtime.sendMessage({type:'LOCK'})`, { awaitPromise: true }).catch(() => {});
  await evalJS(cdp, `chrome.storage.session.remove('starport_session')`, { awaitPromise: true });
  await sleep(600);
  const locked = await providerRequest(cdp, { url, origin, tabId: 7, chain: 'evm', method: 'personal_sign', params: [msgHex, evmAddress] }, { approve: null });
  ok('locked → 4001 (no signature)', !!(locked && locked.error && locked.error.code === 4001), JSON.stringify(locked).slice(0, 90));
  ok('locked → no approval sheet', await evalJS(cdp, 'document.querySelectorAll("#starport-window-host iframe").length===0'));
  // re-unlock for the remaining checks
  await waitFor(cdp, '!!document.getElementById("pw")', 10000, 300);
  await evalJS(cdp, `(()=>{const e=document.getElementById("pw");if(e){e.value=${JSON.stringify(PW)};document.getElementById("go").click();}return true;})()`);
  await waitFor(cdp, '!!document.querySelector("#rows")', 60000, 600);

  // ===================================================================
  console.log('\n[8] WalletConnect namespaces (conservative + correct)');
  const nsGood = await evalJS(cdp, `window.__StarportWalletConnect.buildNamespaces({requiredNamespaces:{eip155:{chains:['eip155:1','eip155:8453'],methods:['personal_sign','eth_sendTransaction'],events:['accountsChanged']}}}, ${JSON.stringify(evmAddress)})`, { awaitPromise: true });
  ok('approves required EVM chains/methods', nsGood && nsGood.ok === true);
  ok('declares the address on each chain', nsGood && nsGood.namespaces.eip155.accounts.every((a) => a.endsWith(evmAddress)));
  ok('does NOT advertise eth_signTransaction (unimplemented)', nsGood && !nsGood.namespaces.eip155.methods.includes('eth_signTransaction'));
  const nsBad = await evalJS(cdp, `window.__StarportWalletConnect.buildNamespaces({requiredNamespaces:{eip155:{chains:['eip155:1'],methods:['eth_signTransaction'],events:[]}}}, ${JSON.stringify(evmAddress)})`, { awaitPromise: true });
  ok('rejects unsupported required method', nsBad && nsBad.ok === false, nsBad && nsBad.reason);
  const nsSol = await evalJS(cdp, `window.__StarportWalletConnect.buildNamespaces({requiredNamespaces:{solana:{chains:['solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'],methods:['solana_signMessage'],events:[]}}}, ${JSON.stringify(evmAddress)})`, { awaitPromise: true });
  ok('rejects a namespace it does not advertise yet (solana)', nsSol && nsSol.ok === false, nsSol && nsSol.reason);

  // ===================================================================
  console.log('\n[8b] Session proposal approval UI on-device (approve + reject)');
  const propP = evalJS(cdp, `(async()=>{
    const WC=window.__StarportWalletConnect; const cap={};
    WC.client={session:{get:()=>({})},approveSession:async(a)=>{cap.approved=a;return {topic:'tA'}},rejectSession:async(a)=>{cap.rejected=a;return true}};
    const topic=await WC._onProposal({id:99,params:{proposer:{metadata:{name:'Example Swap',url:'https://swap.example',description:'swap dapp',icons:[]}},requiredNamespaces:{eip155:{chains:['eip155:1'],methods:['personal_sign','eth_sendTransaction'],events:['accountsChanged']}}}});
    cap.topic=topic; return cap;
  })()`, { awaitPromise: true });
  const propSheetUp = await waitFor(cdp, '!!document.getElementById("starport-wc-decision")', 15000, 200);
  ok('connection-request sheet shown', propSheetUp);
  const propText = await evalJS(cdp, '(document.getElementById("starport-wc-decision")||{}).innerText || ""');
  ok('proposal sheet names the dApp + shows chains/methods', /Example Swap/.test(propText) && /eip155:1/.test(propText) && /personal_sign/.test(propText), propText.replace(/\n/g, ' ').slice(0, 70));
  await shot(cdp, '08-proposal-sheet.png');
  const ptA = await evalJS(cdp, `(()=>{const b=document.getElementById('swc-dec-approve');if(!b)return null;const r=b.getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`);
  await tap(cdp, ptA.x, ptA.y);
  const capA = await propP;
  ok('approve → session namespaces carry the wallet address', !!(capA.approved && capA.approved.namespaces.eip155.accounts.some((a) => a.endsWith(evmAddress))));
  const grantA = await evalJS(cdp, `chrome.storage.local.get('starport_origin_grants').then(r=>!!((r.starport_origin_grants||{})['https://swap.example']||{}).evm)`, { awaitPromise: true });
  ok('approved proposal keeps the origin grant', grantA === true);

  const propRejP = evalJS(cdp, `(async()=>{
    const WC=window.__StarportWalletConnect; const cap={};
    WC.client={session:{get:()=>({})},approveSession:async(a)=>{cap.approved=a;return {topic:'tB'}},rejectSession:async(a)=>{cap.rejected=a;return true}};
    await WC._onProposal({id:100,params:{proposer:{metadata:{name:'Sketchy dApp',url:'https://sketchy.example',description:'',icons:[]}},requiredNamespaces:{eip155:{chains:['eip155:1'],methods:['personal_sign'],events:[]}}}});
    return cap;
  })()`, { awaitPromise: true });
  await waitFor(cdp, '!!document.getElementById("starport-wc-decision")', 15000, 200);
  await shot(cdp, '09-proposal-reject-sheet.png');
  const ptR = await evalJS(cdp, `(()=>{const b=document.getElementById('swc-dec-reject');if(!b)return null;const r=b.getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`);
  await tap(cdp, ptR.x, ptR.y);
  const capR = await propRejP;
  ok('reject → rejectSession called, no approve', !!capR.rejected && !capR.approved);
  const grantR = await evalJS(cdp, `chrome.storage.local.get('starport_origin_grants').then(r=>!!((r.starport_origin_grants||{})['https://sketchy.example']))`, { awaitPromise: true });
  ok('rejected proposal → grant revoked', grantR === false);

  // ===================================================================
  console.log('\n[9] WC session_request → provider mapping on-device');
  const mappedP = evalJS(cdp, `(async()=>{
    const WC=window.__StarportWalletConnect, calls=[];
    WC.client={session:{get:()=>({topic:'t1',peer:{metadata:{name:'Test dApp',url:${JSON.stringify(url)}}},namespaces:{}})}};
    WC._handlers.respond=(a)=>{calls.push(a);return Promise.resolve()};
    await WC._onRequest({id:42,topic:'t1',params:{chainId:'eip155:1',request:{method:'personal_sign',params:[${JSON.stringify(msgHex)},${JSON.stringify(evmAddress)}]}}});
    return calls;
  })()`, { awaitPromise: true });
  await waitSheetText(cdp, 'Starport mobile WalletConnect on-device test');
  await shot(cdp, '05-wc-request-sheet.png');
  await answerSheet(cdp, true);
  const mapped = await mappedP;
  const mresp = mapped && mapped[0] && mapped[0].response;
  ok('WC request → signature delivered to the dApp', !!(mresp && /^0x[0-9a-fA-F]{130}$/.test(mresp.result || '')), JSON.stringify(mresp).slice(0, 90));
  if (mresp && mresp.result) ok('WC-delivered signature recovers to the wallet address', recoverPersonalSign(msgHex, mresp.result).toLowerCase() === (evmAddress || '').toLowerCase());

  // reject path through the WC mapping
  const mappedRejP = evalJS(cdp, `(async()=>{
    const WC=window.__StarportWalletConnect, calls=[];
    WC.client={session:{get:()=>({topic:'t1',peer:{metadata:{name:'Test dApp',url:${JSON.stringify(url)}}},namespaces:{}})}};
    WC._handlers.respond=(a)=>{calls.push(a);return Promise.resolve()};
    await WC._onRequest({id:43,topic:'t1',params:{chainId:'eip155:1',request:{method:'personal_sign',params:[${JSON.stringify(msgHex)},${JSON.stringify(evmAddress)}]}}});
    return calls;
  })()`, { awaitPromise: true });
  await waitFor(cdp, '!!document.querySelector("#starport-window-host iframe")', 20000, 250);
  await answerSheet(cdp, false);
  const mappedRej = await mappedRejP;
  const mrej = mappedRej && mappedRej[0] && mappedRej[0].response;
  ok('WC request → reject → error response, no signature', !!(mrej && mrej.error && mrej.error.code === 4001), JSON.stringify(mrej).slice(0, 90));

  // ===================================================================
  console.log('\n[10] Disconnect path (grant revocation on disconnect)');
  await evalJS(cdp, `(async()=>{const WC=window.__StarportWalletConnect;WC.client={session:{get:()=>({topic:'t1',peer:{metadata:{name:'Test dApp',url:'https://dapp.example'}}})},disconnect:async()=>{}};await WC.disconnect('t1');return true;})()`, { awaitPromise: true });
  const grant2 = await evalJS(cdp, `chrome.storage.local.get('starport_origin_grants')`, { awaitPromise: true });
  ok('disconnect revokes the origin grant', !(grant2 && grant2.starport_origin_grants && grant2.starport_origin_grants['https://dapp.example']));

  await shot(cdp, '10-final.png');
  console.log(`\n${failures === 0 ? '✅ ALL WC ON-DEVICE CHECKS PASSED' : `❌ ${failures} CHECK(S) FAILED`}`);
  fs.writeFileSync(path.join(EVID, 'RESULTS.json'), JSON.stringify(results, null, 2));
  cdp.close();
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('harness error:', e); process.exit(2); });
