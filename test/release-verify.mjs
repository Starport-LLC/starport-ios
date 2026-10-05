/**
 * release-verify.mjs — release-build regression: drives the installed Starport APK over CDP and exercises
 * every Milestone-3 security control on the Android 14 emulator.
 *
 * Requires: emulator running, app installed + launched, `adb forward tcp:9222
 * localabstract:webview_devtools_remote_<pid>` done (see run-verify.sh).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { listTargets, CDP, evalJS, capture } from './cdp.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const EVID = path.resolve(here, '..', 'emulator-evidence', 'release');
fs.mkdirSync(EVID, { recursive: true });
const ADB = process.env.ADB || '/opt/android-sdk/platform-tools/adb';
const PW = 'Starport-Test-123';

let failures = 0;
const results = [];
function ok(name, cond, extra = '') {
  results.push({ name, pass: !!cond, extra });
  console.log(`${cond ? '  ✅' : '  ❌'} ${name}${extra ? ' — ' + extra : ''}`);
  if (!cond) failures++;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function adb(...args) { return execFileSync(ADB, args, { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 }); }
function adbBuf(...args) { return execFileSync(ADB, args, { encoding: 'buffer', maxBuffer: 128 * 1024 * 1024 }); }

async function shot(cdp, name) {
  const buf = await capture(cdp);
  fs.writeFileSync(path.join(EVID, name), buf);
  console.log(`  📸 ${name} (${buf.length} bytes)`);
}

async function tap(cdp, x, y) {
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(60);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

async function touchFinger(times = 3, gap = 600) {
  for (let i = 0; i < times; i++) {
    try { adb('emu', 'finger', 'touch', '1'); } catch (e) { console.log('    finger touch err', e.message); }
    await sleep(gap);
  }
}

async function waitFor(cdp, expr, timeout = 30000, poll = 400) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evalJS(cdp, expr)) return true; } catch (e) {}
    await sleep(poll);
  }
  return false;
}

function blackFraction(pngBuf) {
  // Analyze via python(PIL) for mean brightness.
  const tmp = '/tmp/_sec_shot.png';
  fs.writeFileSync(tmp, pngBuf);
  const out = execFileSync('python3', ['-c', `
import sys
from PIL import Image
import numpy as np
im=np.asarray(Image.open("${tmp}").convert("L")).astype('float32')
print(round(float(im.mean())/255,4), round(float((im<8).mean()),4), im.shape[0], im.shape[1])
`], { encoding: 'utf8' }).trim();
  const [mean, blackFrac, h, w] = out.split(/\s+/);
  return { mean: Number(mean), blackFrac: Number(blackFrac), h: Number(h), w: Number(w) };
}

async function main() {
  const targets = await listTargets(9222);
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('no CDP page target — is the app running + forwarded?');
  const cdp = await CDP.connect(page.webSocketDebuggerUrl);
  cdp.on((m) => {
    if (m.method === 'Runtime.consoleAPICalled') {
      const txt = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      if (/starport-sec|starport-mobile/.test(txt)) console.log('   [page]', txt.slice(0, 180));
    }
    if (m.method === 'Runtime.exceptionThrown') {
      console.log('   [page-error]', JSON.stringify(m.params.exceptionDetails).slice(0, 200));
    }
  });
  await cdp.send('Runtime.enable');
  await cdp.send('Page.enable');

  // ===================================================================
  console.log('\n[1] Bootstrap — shim + security layer + native plugin');
  ok('chrome.* shim installed', await evalJS(cdp, '!!(window.chrome && window.chrome.__starportMobileShim)'));
  ok('security layer installed', await evalJS(cdp, '!!window.__starportSecurity'));
  ok('native SecureVault plugin present', await evalJS(cdp, '!!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SecureVault)'));
  const secCfg = await evalJS(cdp, 'window.__starportSecurity ? window.__starportSecurity.config() : null');
  console.log('   config:', JSON.stringify(secCfg));
  ok('security config has native bridge', secCfg && secCfg.hasNative === true);
  ok('clipboard patch installed', await evalJS(cdp, '!!(navigator.clipboard && navigator.clipboard.__starportPatched)'));

  // ===================================================================
  console.log('\n[2] Device integrity (root/emulator detection — warn only)');
  const integ = await evalJS(cdp, 'window.Capacitor.Plugins.SecureVault.getDeviceIntegrity()');
  console.log('   integrity:', JSON.stringify(integ));
  ok('root/debuggable build detected on this emulator', integ && integ.rooted === true,
     integ ? (integ.reasons || []).slice(0, 2).join('; ') : '');
  const bannerShown = await waitFor(cdp, '!!document.getElementById("starport-sec-banner-integrity")', 6000, 300);
  ok('one-time root warning banner surfaced', bannerShown);
  await shot(cdp, '01-root-warning.png');

  // ===================================================================
  console.log('\n[3] FLAG_SECURE — block screenshots / screen recording');
  const winSecure = adb('shell', 'dumpsys', 'window', 'windows').toString();
  const appIdx = winSecure.indexOf('io.starport.mobile/io.starport.mobile.MainActivity');
  const appBlock = appIdx >= 0 ? winSecure.slice(appIdx, appIdx + 2000) : '';
  const flLine = (appBlock.match(/fl=([^\n]*)/) || [])[1] || '';
  ok('app window flag list includes SECURE', /\bSECURE\b/.test(flLine), flLine.trim().slice(0, 90));
  const appShot = blackFraction(adbBuf('exec-out', 'screencap', '-p'));
  ok('adb screencap of the app is black/blank (FLAG_SECURE active)',
     appShot.blackFrac > 0.98, `black=${appShot.blackFrac} mean=${appShot.mean} ${appShot.w}x${appShot.h}`);
  // negative control: a non-secure surface captures normally
  adb('shell', 'am', 'start', '-a', 'android.settings.SETTINGS'); await sleep(2500);
  const settingsShot = blackFraction(adbBuf('exec-out', 'screencap', '-p'));
  ok('control: Settings (non-secure) screencap is NOT blank', settingsShot.blackFrac < 0.9,
     `black=${settingsShot.blackFrac}`);
  adb('shell', 'am', 'start', '-n', 'io.starport.mobile/.MainActivity'); await sleep(2500);

  // ===================================================================
  console.log('\n[4] Wallet create/import/unlock still pass (regression)');
  const onOnboard = await evalJS(cdp, '!!document.getElementById("create")');
  if (onOnboard) {
    console.log('   creating a fresh disposable wallet…');
    await evalJS(cdp, 'document.getElementById("create").click()');
    await waitFor(cdp, 'document.querySelectorAll(".word").length>0', 60000);
    const words = await evalJS(cdp, 'Array.from(document.querySelectorAll(".word")).map(e=>e.textContent.replace(/^\\d+/,"").trim())');
    ok('mnemonic shown', words && words.length >= 12, `${words && words.length} words`);
    await shot(cdp, '02-mnemonic.png');
    await evalJS(cdp, 'document.getElementById("wrote").click()');
    await waitFor(cdp, 'document.querySelectorAll(".quiz").length>0', 15000);
    const idx = await evalJS(cdp, 'Array.from(document.querySelectorAll(".quiz")).map(e=>Number(e.dataset.i))');
    for (let i = 0; i < idx.length; i++) {
      await evalJS(cdp, `(()=>{const e=document.querySelectorAll(".quiz")[${i}];e.value=${JSON.stringify(words[idx[i]])};e.dispatchEvent(new Event("input",{bubbles:true}));return true;})()`);
    }
    await evalJS(cdp, 'document.getElementById("check").click()');
    await waitFor(cdp, '!!document.getElementById("pw1")', 20000);
    await evalJS(cdp, `(()=>{document.getElementById("pw1").value=${JSON.stringify(PW)};document.getElementById("pw2").value=${JSON.stringify(PW)};document.getElementById("save").click();return true;})()`);
    const homeOk = await waitFor(cdp, '!!document.querySelector("#rows")', 120000, 700);
    ok('create → Home', homeOk);
  } else {
    ok('wallet already present (locked or home)', true);
    if (await evalJS(cdp, '!!document.getElementById("go")')) {
      await evalJS(cdp, `(()=>{document.getElementById("pw").value=${JSON.stringify(PW)};document.getElementById("go").click();return true;})()`);
      await waitFor(cdp, '!!document.querySelector("#rows")', 60000, 700);
    }
  }
  ok('Home rendered', await evalJS(cdp, '!!document.querySelector("#rows")'));
  await shot(cdp, '03-home.png');

  // ===================================================================
  console.log('\n[5] Keystore ciphertext-only vault intact');
  const lsOut = adb('shell', 'ls', '/data/data/io.starport.mobile/shared_prefs').toString().trim();
  ok('secure vault file exists', /starport_secure_vault\.xml/.test(lsOut), lsOut.replace(/\n/g, ' '));
  const vaultXml = adb('shell', 'cat', '/data/data/io.starport.mobile/shared_prefs/starport_secure_vault.xml').toString();
  const plainWords = /\b(abandon|ability|able|about|above|absent|absorb|abstract)\b/i.test(vaultXml);
  ok('vault file holds no plaintext mnemonic', !plainWords);
  const capXml = adb('shell', 'cat', '/data/data/io.starport.mobile/shared_prefs/CapacitorStorage.xml').toString();
  ok('starport_vault absent from plain Preferences', !/starport_vault/.test(capXml));
  // bio wrapper (if enrolled later) must be ciphertext, not the raw password
  ok('bio wrapped secret (if present) has no raw password', !/Starport-Test-123/.test(vaultXml));

  // ===================================================================
  console.log('\n[6] Biometric unlock');
  await evalJS(cdp, 'window.__starportSecurity.dismissAllBanners()');
  const can = await evalJS(cdp, 'window.Capacitor.Plugins.SecureVault.canAuthenticate()');
  console.log('   canAuthenticate:', JSON.stringify(can));
  ok('fingerprint hardware enrolled + available (BIOMETRIC_STRONG)', can && can.available === true, can && can.statusName);
  ok('biometric not yet enabled', can && can.enabled === false);

  // enable (wrap the password under the biometric-bound key)
  await evalJS(cdp, `window.__starportSecurity.setPasswordCandidate(${JSON.stringify(PW)})`);
  const enrollPromise = evalJS(cdp, 'window.Capacitor.Plugins.SecureVault.enrollBiometric({password:' + JSON.stringify(PW) + '})', { awaitPromise: true });
  await sleep(1500); await touchFinger(3, 700);
  const enroll = await enrollPromise;
  console.log('   enrollBiometric:', JSON.stringify(enroll));
  ok('biometric enrollment succeeded (prompt + fingerprint)', enroll && enroll.ok === true, enroll && enroll.code);
  const can2 = await evalJS(cdp, 'window.Capacitor.Plugins.SecureVault.canAuthenticate()');
  ok('biometric now enabled', can2 && can2.enabled === true);

  // lock, then unlock with fingerprint
  await evalJS(cdp, 'window.__starportSecurity.lockVault("test-lock")');
  const locked1 = await waitFor(cdp, '!!document.getElementById("go") && !!document.getElementById("pw")', 8000, 300);
  ok('lock → unlock screen shown', locked1);
  const bioBtn = await waitFor(cdp, '!!document.getElementById("starport-bio-unlock")', 8000, 300);
  ok('“Unlock with fingerprint” button injected on unlock screen', bioBtn);
  await shot(cdp, '04-unlock-screen-biometric.png');
  // cancel path first: open prompt then dismiss it (BACK) → must stay locked (no lockout, no crash)
  await evalJS(cdp, 'document.getElementById("starport-bio-unlock").click()');
  await sleep(1800);
  adb('shell', 'input', 'keyevent', '4'); // BACK dismisses the prompt
  await sleep(1500);
  const stillLocked = await evalJS(cdp, '!!document.getElementById("go")');
  ok('biometric canceled → still on unlock screen (password fallback intact)', stillLocked);
  // now succeed
  await evalJS(cdp, 'document.getElementById("starport-bio-unlock").click()');
  await sleep(1800); await touchFinger(3, 700);
  const bioHome = await waitFor(cdp, '!!document.querySelector("#rows")', 30000, 500);
  ok('biometric unlock → Home', bioHome);
  if (bioHome) await shot(cdp, '05-unlocked-via-biometric.png');

  // password fallback end-to-end
  await evalJS(cdp, 'window.__starportSecurity.lockVault("test-lock-2")');
  await waitFor(cdp, '!!document.getElementById("go")', 8000, 300);
  await evalJS(cdp, `(()=>{document.getElementById("pw").value=${JSON.stringify(PW)};document.getElementById("go").click();return true;})()`);
  const pwHome = await waitFor(cdp, '!!document.querySelector("#rows")', 60000, 600);
  ok('password fallback unlock → Home', pwHome);

  // ===================================================================
  console.log('\n[7] Auto-lock on background (grace ~1s)');
  adb('shell', 'input', 'keyevent', '3'); // HOME
  await sleep(3000);
  adb('shell', 'am', 'start', '-n', 'io.starport.mobile/.MainActivity');
  const bgLocked = await waitFor(cdp, '!!document.getElementById("go") && !document.querySelector("#rows")', 12000, 400);
  ok('background > grace → unlock screen on return', bgLocked);
  await shot(cdp, '06-autolock-on-background.png');
  // restore to Home for next tests
  await evalJS(cdp, `(()=>{document.getElementById("pw").value=${JSON.stringify(PW)};document.getElementById("go").click();return true;})()`);
  await waitFor(cdp, '!!document.querySelector("#rows")', 60000, 600);

  // ===================================================================
  console.log('\n[8] Idle auto-lock');
  await evalJS(cdp, 'window.__starportSecurity.__setIdleForTest(1500)');
  await evalJS(cdp, 'window.__starportSecurity.resetIdle()');
  const idleLocked = await waitFor(cdp, '!!document.getElementById("go") && !document.querySelector("#rows")', 8000, 300);
  ok('idle timeout → vault locked', idleLocked);
  await evalJS(cdp, 'window.__starportSecurity.__setIdleForTest(300000)');
  await evalJS(cdp, `(()=>{document.getElementById("pw").value=${JSON.stringify(PW)};document.getElementById("go").click();return true;})()`);
  await waitFor(cdp, '!!document.querySelector("#rows")', 60000, 600);

  // ===================================================================
  console.log('\n[9] Clipboard auto-clear');
  // Subscribe to the native clear event — proof the wipe ran, without ever
  // reading the clipboard back (which Android restricts).
  await evalJS(cdp, `(()=>{window.__clipEvents=[];try{Capacitor.addListener('SecureVault','clipboardCleared',function(e){window.__clipEvents.push(e);});}catch(err){}return true;})()`);
  await evalJS(cdp, 'window.__starportSecurity.dismissAllBanners()');
  // Real "Copy address" button on the Receive screen (drive it with a trusted tap).
  await evalJS(cdp, '(()=>{const a=document.getElementById("addrs");if(a)a.click();return !!a})()');
  const recv = await waitFor(cdp, '!!document.getElementById("copy-receive") && !!document.querySelector(".receive-address")', 15000, 400);
  ok('Receive screen with a real copy button', recv);
  await evalJS(cdp, 'window.__starportSecurity.__setClipClearForTest(2500)');
  const rect = await evalJS(cdp, '(()=>{const e=document.getElementById("copy-receive");const r=e.getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()');
  await tap(cdp, rect.x, rect.y);
  await sleep(1200);
  const copyStatus = await evalJS(cdp, '(document.getElementById("receive-status")||{}).textContent');
  ok('wallet copy succeeded (async API blocked → execCommand fallback)', copyStatus === 'Address copied', 'status=' + JSON.stringify(copyStatus));
  await waitFor(cdp, 'window.__clipEvents && window.__clipEvents.length>0', 8000, 400);
  const clipEvs = await evalJS(cdp, 'window.__clipEvents || []');
  ok('native clipboard-cleared event fired', clipEvs.length > 0, JSON.stringify(clipEvs));
  ok('clipboard still held the copied value at clear time (matched)', clipEvs.some((x) => x && x.matched === true), JSON.stringify(clipEvs));
  ok('clipboard was actually cleared', clipEvs.some((x) => x && x.cleared === true), JSON.stringify(clipEvs));
  await evalJS(cdp, 'window.__starportSecurity.__setClipClearForTest(45000)');
  await evalJS(cdp, '(()=>{const b=document.getElementById("back");if(b)b.click();return true})()');
  await waitFor(cdp, '!!document.querySelector("#rows")', 15000, 500);

  // ===================================================================
  console.log('\n[10] Console diagnostics');
  console.log(`   (see [page] lines above)`);

  // ===================================================================
  console.log(`\n${failures === 0 ? '✅ ALL CHECKS PASSED' : `❌ ${failures} CHECK(S) FAILED`}`);
  fs.writeFileSync(path.join(EVID, 'RESULTS.json'), JSON.stringify(results, null, 2));
  cdp.close();
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('harness error:', e); process.exit(2); });
