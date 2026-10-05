/**
 * biometric-invalidation.mjs — clean-slate proof of the biometric KEY-LOSS safety path.
 *
 * Scenario: the Keystore biometric wrap key is bound with
 * setUserAuthenticationRequired(true) + setInvalidatedByBiometricEnrollment(true).
 * If the biometric enrolment changes (or is removed), that key becomes unusable.
 * The wallet MUST NOT lock the user out: it forgets the biometric wrapper, disables
 * biometric unlock, tells the user, and leaves the PASSWORD as the fallback.
 *
 * On the Android emulator a biometric-enrolment change is forced by clearing the
 * device credential (Android removes fingerprints with it), which invalidates the
 * bound key (key gone → NO_KEY, or invalidated → KEY_INVALIDATED; both are handled).
 *
 * Prereq: fresh install + launch + `adb forward tcp:9222 localabstract:webview_devtools_remote_<pid>`.
 */
import { execFileSync } from 'node:child_process';
import { listTargets, CDP, evalJS } from './cdp.mjs';

const ADB = process.env.ADB || '/opt/android-sdk/platform-tools/adb';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function adb(...a) { return execFileSync(ADB, a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); }
const PW = 'Starport-Test-123';
let failures = 0;
function ok(name, cond, extra = '') { console.log(`${cond ? '  ✅' : '  ❌'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) failures++; }

// ---- host-side Settings automation (fingerprint enrol/remove) -------------
async function uiText() {
  for (let i = 0; i < 3; i++) {
    try {
      adb('shell', 'rm', '-f', '/sdcard/ui.xml');
      const o = adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml');
      if (/dumped to/i.test(o)) return adb('shell', 'cat', '/sdcard/ui.xml');
    } catch (e) {}
    await sleep(300);
  }
  return adb('shell', 'cat', '/sdcard/ui.xml');
}
function center(xml, text) {
  const re = /<node[^>]*>/g; let m;
  while ((m = re.exec(xml))) {
    const n = m[0];
    const t = (n.match(/text="([^"]*)"/) || [])[1] || '';
    if (t.trim() === text) {
      const b = (n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || []).map(Number);
      if (b.length === 5) return { x: (b[1] + b[3]) / 2, y: (b[2] + b[4]) / 2 };
    }
  }
  return null;
}
async function tapText(text, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const c = center(await uiText(), text);
    if (c) { adb('shell', 'input', 'tap', String(Math.round(c.x)), String(Math.round(c.y))); return true; }
    adb('shell', 'input', 'swipe', '540', '1900', '540', '900', '200'); await sleep(400);
  }
  return false;
}
function printCount() { const m = adb('shell', 'dumpsys', 'fingerprint').match(/"count":(\d+)/); return m ? Number(m[1]) : -1; }
async function ensureFingerprintEnrolled() {
  if (printCount() > 0) return true;
  adb('shell', 'input', 'keyevent', '3'); // HOME
  await sleep(500);
  try { adb('shell', 'locksettings', 'set-pin', '1234'); } catch (e) {}
  await sleep(900);
  adb('shell', 'am', 'start', '-n', 'com.android.settings/.biometrics.fingerprint.FingerprintEnrollIntroduction');
  // UI-text driven walk (dump is delete+verified to avoid stale reads): PIN → intro → sensor.
  for (let i = 0; i < 40 && printCount() === 0; i++) {
    await sleep(800);
    const topm = adb('shell', 'dumpsys', 'activity', 'activities').match(/topResumedActivity=ActivityRecord\{[^ ]+ [^ ]+ ([^ ]+)/);
    const top = topm ? topm[1] : '';
    if (/launcher/i.test(top)) {
      adb('shell', 'am', 'start', '-n', 'com.android.settings/.biometrics.fingerprint.FingerprintEnrollIntroduction');
      await sleep(1500);
      continue;
    }
    const x = await uiText();
    if (/Fingerprint added/.test(x)) break;
    if (/Re-enter your PIN|Enter your device PIN|Enter your PIN/.test(x)) {
      adb('shell', 'input', 'text', '1234'); await sleep(400); adb('shell', 'input', 'keyevent', '66'); await sleep(1200);
      continue;
    }
    if (/Set up Pixel Imprint|How it works/.test(x)) { await tapText('I AGREE'); await sleep(1200); continue; }
    if (/Can’t complete|Can't complete/.test(x)) { await tapText('TRY AGAIN'); await sleep(900); continue; }
    // sensor / enrolling screens
    try { adb('emu', 'finger', 'touch', '1'); } catch (e) {}
  }
  await tapText('DONE'); await sleep(800);
  // Bring the wallet back to the foreground so its BiometricPrompt can attach.
  try { adb('shell', 'am', 'start', '-n', 'io.starport.mobile/.MainActivity'); } catch (e) {}
  await sleep(2200);
  return printCount() > 0;
}
function clearCredential() {
  if (printCount() === 0) return true;
  for (const pin of ['1234', '4321', '']) {
    try { const args = ['shell', 'locksettings', 'clear']; if (pin) args.push('--old', pin); adb(...args); } catch (e) {}
    if (printCount() === 0) return true;
  }
  return printCount() === 0;
}

// ---- CDP helpers ----------------------------------------------------------
const targets = await listTargets(9222);
const cdp = await CDP.connect(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await cdp.send('Runtime.enable'); await cdp.send('Page.enable');
const waitFor = async (e, ms, poll = 600) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await evalJS(cdp, e)) return true; } catch (x) {} await sleep(poll); } return false; };
const onHome = () => evalJS(cdp, '!!document.querySelector("#rows")');

async function createIfNeeded() {
  if (await evalJS(cdp, '!!document.getElementById("create")')) {
    console.log('   creating fresh wallet…');
    await evalJS(cdp, 'document.getElementById("create").click()');
    await waitFor('document.querySelectorAll(".word").length>0', 60000);
    const words = await evalJS(cdp, 'Array.from(document.querySelectorAll(".word")).map(e=>e.textContent.replace(/^\\d+/,"").trim())');
    await evalJS(cdp, 'document.getElementById("wrote").click()');
    await waitFor('document.querySelectorAll(".quiz").length>0', 15000);
    const idx = await evalJS(cdp, 'Array.from(document.querySelectorAll(".quiz")).map(e=>Number(e.dataset.i))');
    for (let i = 0; i < idx.length; i++) await evalJS(cdp, `(()=>{const e=document.querySelectorAll(".quiz")[${i}];e.value=${JSON.stringify(words[idx[i]])};e.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
    await evalJS(cdp, 'document.getElementById("check").click()');
    await waitFor('!!document.getElementById("pw1")', 20000);
    await evalJS(cdp, `(()=>{document.getElementById("pw1").value=${JSON.stringify(PW)};document.getElementById("pw2").value=${JSON.stringify(PW)};document.getElementById("save").click();return true})()`);
    await waitFor('!!document.querySelector("#rows")', 120000, 800);
  } else if (await evalJS(cdp, '!!document.getElementById("go")')) {
    await evalJS(cdp, `(()=>{document.getElementById("pw").value=${JSON.stringify(PW)};document.getElementById("go").click();return true})()`);
    await waitFor('!!document.querySelector("#rows")', 90000, 800);
  }
}
async function appEnroll() {
  await evalJS(cdp, `window.__starportSecurity.dismissAllBanners();window.__starportSecurity.setPasswordCandidate(${JSON.stringify(PW)});window.__starportSecurity.enableBiometric();`);
  for (let i = 0; i < 25; i++) {
    await sleep(700);
    try { adb('emu', 'finger', 'touch', '1'); } catch (e) {}
    const s = await evalJS(cdp, 'window.Capacitor.Plugins.SecureVault.canAuthenticate()');
    if (s && s.enabled) return true;
  }
  return false;
}
async function tryBioUnlock(maxMs) {
  await evalJS(cdp, 'window.__lastBioResult=null; window.__starportSecurity.unlockViaBiometric();');
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    try { adb('emu', 'finger', 'touch', '1'); } catch (e) {}
    const r = await evalJS(cdp, 'window.__lastBioResult || null');
    if (r) return r;
    await sleep(900);
  }
  return null;
}
async function lock() { await evalJS(cdp, 'window.__starportSecurity.lockVault("t")'); return waitFor('!!document.getElementById("go")', 8000, 400); }
async function pwUnlock() {
  if (await evalJS(cdp, '!!document.getElementById("go")')) {
    await evalJS(cdp, `(()=>{document.getElementById("pw").value=${JSON.stringify(PW)};document.getElementById("go").click();return true})()`);
    await waitFor('!!document.querySelector("#rows")', 90000, 800);
  }
  return onHome();
}

console.log('\n[1] Fingerprint enrolled on device:', await ensureFingerprintEnrolled(), '| prints:', printCount());
await adb('shell', 'am', 'start', '-n', 'io.starport.mobile/.MainActivity'); await sleep(2500);

console.log('\n[2] Fresh wallet + biometric enrol');
await createIfNeeded(); ok('Home', await onHome());
ok('biometric enrolled', await appEnroll());

console.log('\n[3] Baseline biometric unlock works');
await lock(); let r = await tryBioUnlock(25000);
ok('biometric unlock → Home (baseline)', await onHome(), JSON.stringify(r));

console.log('\n[4] Force a biometric-enrolment change (clear device credential ⇒ fingerprints removed)');
clearCredential();
await sleep(1500);
ok('credential cleared (enrolment removed)', printCount() === 0, 'prints=' + printCount());
await adb('shell', 'am', 'start', '-n', 'io.starport.mobile/.MainActivity'); await sleep(2500);

console.log('\n[5] Biometric unlock after key loss → must degrade safely');
await evalJS(cdp, 'window.__starportSecurity.dismissAllBanners()');
await lock();
await evalJS(cdp, '(()=>{const b=document.getElementById("starport-bio-unlock");if(b)b.click();return !!b})()');
r = await tryBioUnlock(18000);
console.log('   result:', JSON.stringify(r));
ok('key reported unusable (KEY_INVALIDATED / NO_KEY)', r && (r.code === 'KEY_INVALIDATED' || r.code === 'NO_KEY'), JSON.stringify(r));
const st = await evalJS(cdp, 'window.Capacitor.Plugins.SecureVault.canAuthenticate()');
ok('biometric auto-disabled', st && st.enabled === false, JSON.stringify(st));
ok('banner instructs re-setup', await evalJS(cdp, '!!document.getElementById("starport-sec-banner-bio-invalid")'));
ok('still on unlock screen — NOT locked out', await evalJS(cdp, '!!document.getElementById("go")'));

console.log('\n[6] Password fallback (never locked out) + re-enroll works');
ok('password unlocked after key loss', await pwUnlock());
ok('re-enrole device fingerprint', await ensureFingerprintEnrolled());
ok('re-enrol biometric', await appEnroll());
await lock();
r = await tryBioUnlock(25000);
ok('biometric unlock works again after re-enrol', await onHome(), JSON.stringify(r));

console.log(`\n${failures === 0 ? '✅ INVALIDATION / KEY-LOSS SAFETY VERIFIED' : `❌ ${failures} CHECK(S) FAILED`}`);
cdp.close();
process.exit(failures === 0 ? 0 : 1);
