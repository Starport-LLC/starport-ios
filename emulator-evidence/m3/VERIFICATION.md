# Milestone 3 — on-device verification (Android 14 emulator)

**Date:** 2026-10-05 · **Host:** frankie.x1scroll.io · **Result: PASS**

Five mobile security controls (biometric unlock, FLAG_SECURE, auto-lock,
clipboard auto-clear, root warning) implemented and exercised **on a real
Android 14 emulator** driving the actual app over Chrome DevTools Protocol.

## Environment
- Emulator: `starport_test` (pixel_6, **Android 14 / SDK 34**, x86_64), KVM-accelerated.
- Fingerprint **enrolled** in Settings; `adb emu finger touch 1` drives biometrics.
- SDK: `/opt/android-sdk` (platform-tools + emulator 37.2.12).
- APK: `android/app/build/outputs/apk/debug/app-debug.apk`
  - **103,239,455 bytes**
  - SHA-256 `b329a34b5f7acad453037b130285d087e64b2b50e501179336dcd8c03a5feffa`
- Driving: `adb forward tcp:9222 localabstract:webview_devtools_remote_<pid>` →
  `test/cdp.mjs` (raw CDP; Playwright's browser-level CDP is unsupported by the WebView).

## How to reproduce
```bash
export PATH="$PATH:/opt/android-sdk/platform-tools"
/opt/android-sdk/emulator/emulator -avd starport_test -no-window -no-audio \
  -no-boot-anim -gpu swiftshader_indirect -no-snapshot -accel on &
adb wait-for-device
(cd projects/starport-mobile && npm run apk)          # builds app-debug.apk
adb uninstall io.starport.mobile 2>/dev/null
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n io.starport.mobile/.MainActivity
PID=$(adb shell pidof io.starport.mobile | tr -d '\r')
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
node test/emulator-verify.mjs          # all five controls (creates a disposable wallet)
node test/biometric-invalidation.mjs   # key-invalidation / key-loss safety path
```

> `emulator-verify.mjs` expects a **fresh install** (the one-time root warning is
> persisted after first show); the repro above starts with `adb uninstall`, so the
> warning fires again. A fingerprint must be enrolled in Settings for the biometric
> checks (`emulator-verify` §6 assumes one is present; `biometric-invalidation`
> enrols one itself if needed).

## Results — `test/emulator-verify.mjs`  → **ALL CHECKS PASSED**

| # | Control | Check | Result |
|---|---------|-------|--------|
| 1 | bootstrap | chrome shim + security layer + native plugin + clipboard patch | ✅ |
| 2 | root warn | `getDeviceIntegrity` → `rooted:true` (userdebug) | ✅ |
| 2 | root warn | one-time warning banner surfaced | ✅ `01-root-warning.png` |
| 3 | FLAG_SECURE | app window flags include `SECURE` | ✅ |
| 3 | FLAG_SECURE | `adb screencap` of app → fully black (black=1.0) | ✅ |
| 3 | FLAG_SECURE | control: Settings screencap NOT black | ✅ |
| 4 | regression | create wallet → 24-word phrase → Quiz → Home | ✅ `02-mnemonic.png`, `03-home.png` |
| 5 | regression | Keystore vault present; no plaintext; absent from plain prefs | ✅ |
| 6 | biometric | `canAuthenticate` → `SUCCESS` (BIOMETRIC_STRONG) | ✅ |
| 6 | biometric | enroll via prompt + fingerprint → `{ok:true}` | ✅ |
| 6 | biometric | lock → bio button → prompt → Home | ✅ `04-…`, `05-…` |
| 6 | biometric | **canceled** prompt → still on unlock screen | ✅ |
| 6 | biometric | **password fallback** unlock → Home | ✅ |
| 7 | auto-lock | background 3 s → return → unlock screen | ✅ `06-…` |
| 8 | auto-lock | idle timeout → unlock screen | ✅ |
| 9 | clipboard | wallet "Copy address" succeeds (execCommand fallback) | ✅ |
| 9 | clipboard | native `clipboardCleared {matched:true, cleared:true}` | ✅ |

## Results — `test/biometric-invalidation.mjs`  → **INVALIDATION / KEY-LOSS SAFETY VERIFIED**

| Step | Check | Result |
|------|-------|--------|
| 1 | fingerprint enrolled on device | ✅ |
| 2 | fresh wallet + biometric enrol | ✅ |
| 3 | **baseline** biometric unlock → Home | ✅ |
| 4 | enrolment change forced (credential cleared ⇒ prints=0) | ✅ |
| 5 | biometric attempt after key loss → `NO_KEY` | ✅ |
| 5 | biometric auto-disabled | ✅ |
| 5 | banner instructs re-setup | ✅ |
| 5 | still on unlock screen — **not locked out** | ✅ |
| 6 | **password fallback** unlocks | ✅ |
| 6 | device + app re-enrol; biometric unlock works again | ✅ |

## Evidence files (this dir)
- `01-root-warning.png` — one-time device-integrity warning banner
- `02-mnemonic.png` — 24-word seed phrase (creation)
- `03-home.png` — Home
- `04-unlock-screen-biometric.png` — unlock screen with "Unlock with fingerprint"
- `05-unlocked-via-biometric.png` — Home after a fingerprint unlock
- `06-autolock-on-background.png` — unlock screen after backgrounding
- `RESULTS.json` — machine-readable check results

(The screenshots are CDP renderer captures; the OS-level `screencap` is black by
design under FLAG_SECURE — see `[3]` above.)

## Honest gaps
- **Biometric hardware:** the emulator is a *virtual* fingerprint sensor (TEE-emulated,
  no StrongBox). Real-face/fingerprint devices use the same code path but are
  device-only.
- **`KeyPermanentlyInvalidatedException` (invalidated-but-present key):** the
  emulator refuses a 2nd fingerprint enrolment, so this exact exception could not
  be forced; the equivalent *key-loss* path (`NO_KEY`) was verified, and the
  invalidated-while-present case is handled by the same catch. Device-only.
- **Clipboard:** Android 10+ blocks reading another app's clipboard; verification
  uses the native `clipboardCleared` event (matched+cleared), not a clipboard read-back.
  The wallet's copy buttons work on-device thanks to the execCommand fallback.
- **Root warning:** fires on this emulator because it is a userdebug build; on a
  production `user` build it would fire only for genuinely rooted/compromised devices.
- Disposable test wallet only; no store submission; nothing pushed.
