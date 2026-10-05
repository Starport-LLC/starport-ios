# SECURITY — Mobile controls (Milestone 3): biometric, FLAG_SECURE, auto-lock, clipboard, root-warn

**Status:** implemented, **verified on-device on an Android 14 emulator** (see
[emulator-evidence/m3/VERIFICATION.md](./emulator-evidence/m3/VERIFICATION.md)).
Disposable test wallet only. No store submission, no push.

This builds on Milestone 2 ([SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md)) —
the Keystore-encrypted SecureVault. The five controls below raise the Android
wallet toward MetaMask/Rabby-level device security. Nothing in the bundled
`popup.js` was modified; all wiring lives in `scripts/security.js` (loaded after
the chrome shim, before `popup.js`) plus native code in `SecureVaultPlugin.java`.

```
popup.js (unmodified)
   │  navigator.clipboard.writeText(...)                ← auto-clear armed
   │  chrome.storage.session[...]                        ← vault lock signal
   ▼
scripts/security.js
   ├── biometric  → SecureVault.canAuthenticate/enrollBiometric/biometricUnlock
   ├── auto-lock  → SecureVault 'appBackground'/'appForeground' + idle timer
   ├── clipboard  → SecureVault.clearClipboardAfter (+ writeText patch)
   └── root warn  → SecureVault.getDeviceIntegrity
   ▼
SecureVault plugin (Android Keystore + BiometricPrompt)
MainActivity (FLAG_SECURE + lifecycle → plugin listeners)
```

---

## 1. Biometric unlock (fingerprint / face)

### Design (the important part — never lock the user out)

Biometric is a **convenience gate over the Keystore**, never a replacement for the
password. The vault is still sealed with the user's password (PBKDF2-600k +
AES-GCM); biometric only lets a stored copy of that password be released after a
fingerprint.

* **Key:** `starport_bio_wrap_key` — AES-256-GCM in the Android Keystore, created with
  `setUserAuthenticationRequired(true)` + `setUserAuthenticationParameters(0,
  AUTH_BIOMETRIC_STRONG)` (per-use auth) and `setInvalidatedByBiometricEnrollment(true)`.
* **What it protects:** the user's vault password, AES-GCM-wrapped, stored as
  `starport_bio_wrapped` `{iv,ct}` (+ `starport_bio_enabled`) inside the
  Keystore-backed store. A wrapped blob is useless without a live biometric auth.
* **`enrollBiometric({password})`** — creates the key, shows a `BiometricPrompt`
  carrying the `Cipher` as a `CryptoObject`, wraps the password on success.
* **`biometricUnlock()`** — prompts; on success decrypts the wrapped password and
  returns it to JS, which drives the wallet's ordinary password unlock (`#pw` +
  `#go`). The wallet re-derives and opens as normal.
* **`canAuthenticate()`** — reports availability without prompting.
* **`authenticate()`** — generic gate (prompt only).

### Password fallback (always present)

The unlock screen keeps the `#pw` field and `#go` button unconditionally. The
biometric button is an *addition*; a device with no enrolled biometric simply gets
no button (`canAuthenticate` != SUCCESS). A canceled/failed prompt leaves the user
on the same screen with the password field. **There is no path where biometric is
required to open the vault.**

### Key invalidation / key loss handling

`setUserAuthenticationRequired(true)` means the key can become permanently
unusable when the biometric enrolment changes (new/removed fingerprint) or the
secure lock state changes. That is handled so the user is **never locked out**:

* `KeyPermanentlyInvalidatedException` at `Cipher.init`, or any failure to unwrap
  (incl. `AEADBadTagException` from a mismatched/again-invalid key) → native wipes
  the wrapped password + Keystore key and returns `KEY_INVALIDATED`.
* If the key/alias is entirely gone → `NO_KEY`; if no wrap exists → `NOT_ENROLLED`.
* JS (`unlockViaBiometric`) treats `KEY_INVALIDATED` / `NO_KEY` / `NOT_ENROLLED` /
  `BAD_BLOB` as "forget biometrics": disables it, shows a one-time banner
  ("Fingerprint unlock needs to be set up again — unlock with your password, then
  re-enable"), and **stays on the unlock screen**. The user unlocks with the
  password (unchanged) and can re-enable biometrics afterwards.

> Note: the vault itself is *never* re-encrypted by this path — only the biometric
> convenience wrapper is discarded. Re-wrapping happens on the next successful
> password + "Enable".

### Verification (emulator, `test/emulator-verify.mjs` §6, `test/biometric-invalidation.mjs`)
* `canAuthenticate()` → `SUCCESS` (BIOMETRIC_STRONG) with an enrolled emulator fingerprint.
* Enroll → real `BiometricPrompt` satisfied by `adb emu finger touch 1` → `{ok:true}`.
* Lock → "Unlock with fingerprint" button → prompt → Home. ✅
* Prompt **canceled** (BACK) → stays on unlock screen; password still unlocks. ✅
* Force enrolment loss (clear device credential ⇒ fingerprints removed) → next
  biometric attempt returns `NO_KEY` → biometric auto-disabled + banner + still on
  unlock screen → **password unlocks**; re-enrol (device + app) → biometric unlock
  works again. ✅

**Honest gap:** the emulator's virtual fingerprint HAL refuses a *second*
enrolment, so `KeyPermanentlyInvalidatedException` (key invalidated but still
present) could not be forced with a new print; the equivalent key-loss path
(`NO_KEY`) was verified instead, and the invalidated-while-present path is handled
in the same catch and is device-only. Also emulator "biometric" is a virtual
sensor, not real hardware.

---

## 2. FLAG_SECURE (block screenshots + screen recording)

`MainActivity.onCreate` sets
`getWindow().setFlags(FLAG_SECURE, FLAG_SECURE)` unconditionally — not behind a
setting. The whole app (seed phrase, keys, balances) is protected; the OS
compositor refuses to capture it, screen recorders get a blank surface, and the
recents thumbnail is blanked. There is no toggle that defaults to insecure.

### Verification
* App window flags include `SECURE` (`dumpsys window windows`). ✅
* `adb exec-out screencap` of the app → **fully black** (`black=1.0, mean=0`). ✅
* Control: `screencap` of Settings (not secure) → normal, non-black. ✅
* Note: DevTools `Page.captureScreenshot` (used for the evidence PNGs) still
  renders the WebView from inside the renderer, which is why the screenshots below
  are visible despite FLAG_SECURE.

---

## 3. Auto-lock (idle + background)

* **Idle:** 5-minute inactivity timer (`IDLE_LOCK_MS`), reset by real user input.
* **Background:** `MainActivity.onStop/onStart` → `SecureVault` emits
  `appBackground` / `appForeground` events; `appForeground` carries `backgroundedMs`
  so a frozen WebView can't defeat the timer. If away ≥ **1 s** (grace), the vault
  locks immediately on return.
* **Lock action:** `chrome.storage.session.remove('starport_session')`. The wallet
  already listens for exactly that (its own `#lock` path) and re-renders its unlock
  screen + clears the decrypted passphrase. Our layer purges its own captured
  password too.

### Verification
* Background (HOME) 3 s → return → **unlock screen**. ✅
* Short idle (`__setIdleForTest`) → **unlock screen**. ✅

---

## 4. Clipboard auto-clear

`SecureVault.clearClipboardAfter({ms, match})` posts a main-thread delayed
`ClipboardManager` wipe (`clearPrimaryClip()` on API 28+). If `match` is given it
only clears when the clipboard still holds that exact value (so it never destroys
something the user copied later). It emits a `clipboardCleared {matched, cleared}`
event as evidence/UX hook.

`scripts/security.js` wraps `navigator.clipboard.writeText` to arm the clear
(45 s) after any copy. **Important on-device finding:** the Android WebView
**blocks the async Clipboard API** (`writeText` throws `NotAllowedError`) while
`document.execCommand('copy')` still works — so the layer transparently falls back
to `execCommand`, which both **fixes the wallet's copy buttons on Android** and
arms the clear. `document.execCommand` is also patched so any copy path arms it.

> Android 10+ restricts clipboard reads to the foreground app; the wipe runs while
> the user is normally still in-app. Reading the clipboard back is intentionally
> never done by the app.

### Verification
* Trusted tap on the wallet's "Copy address" → status becomes **"Address copied"**
  (i.e. the copy actually happened via the fallback). ✅
* Native `clipboardCleared` event fires with `{matched:true, cleared:true}` — the
  value was present at clear time **and** was cleared. ✅

---

## 5. Root / emulator detection (warn, never block)

`SecureVault.getDeviceIntegrity()` checks `su`/Magisk paths, root-manager packages,
`test-keys`/`userdebug`/`eng` builds, `ro.debuggable`/`ro.secure`, `which su`, and
emulator markers (`goldfish`/`ranchu`, generic fingerprint/model). JS shows a
**one-time dismissible banner** on first launch ("this device may be rooted; your
funds are at higher risk"). It never blocks — false positives would lock users out.

### Verification
* Emulator (userdebug) → `{rooted:true, emulator:true, reasons:["build type is userdebug"], …}`. ✅
* One-time banner surfaced. ✅

---

## Files touched

| File | Change |
|------|--------|
| `android/app/src/main/java/io/starport/mobile/SecureVaultPlugin.java` | + biometric (canAuthenticate/authenticate/enrollBiometric/biometricUnlock/disableBiometric), + clearClipboardAfter, + getDeviceIntegrity, + appBackground/appForeground lifecycle listeners |
| `android/app/src/main/java/io/starport/mobile/MainActivity.java` | FLAG_SECURE; onStop/onStart → lifecycle events |
| `android/app/src/main/AndroidManifest.xml` | `USE_BIOMETRIC`, `USE_FINGERPRINT` |
| `android/app/build.gradle`, `android/variables.gradle` | `androidx.biometric:biometric:1.1.0` |
| `scripts/security.js` | the JS security layer (**new**) |
| `scripts/prepare-www.mjs` | copy + load `starport-mobile-security.js` |
| `test/cdp.mjs`, `test/emulator-verify.mjs`, `test/biometric-invalidation.mjs` | CDP verification harness (**new**) |

**Build:** `npm run apk` → `app-debug.apk` (see VERIFICATION.md for size/SHA).
`popup.js` and all other wallet bundles are unchanged.
