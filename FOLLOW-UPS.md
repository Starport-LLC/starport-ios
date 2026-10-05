# FOLLOW-UPS

Ordered by what matters before this stops being a "milestone" and becomes a wallet.

## ✅ Done — before real funds

0. **Native secure key storage (Android Keystore)** — **DONE (Milestone 2).**
   A native `SecureVault` Capacitor plugin writes the sensitive keys (sealed
   vault blob, account registry, passphrase, API keys) to
   `EncryptedSharedPreferences` wrapped by an Android-Keystore `MasterKey`
   (AES-256-GCM; StrongBox/TEE when available). The shim routes those keys there
   and keeps them out of plain Preferences *and* the localStorage mirror; legacy
   plaintext secrets are migrated and purged. `allowBackup` is off. Full detail +
   device test steps: **[SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md)**.

   *Residual:* the native path is build-verified but **not** run on a device yet
   (no emulator on the host) — see item 13. Also note `androidx.security:security-crypto`
   is **deprecated upstream**; a future pass should replace the wrapping step with a
   direct `KeyGenParameterSpec` AES-GCM key + per-value AEAD, or a maintained alternative.

## ✅ Done — Milestone 3 mobile controls (see [SECURITY-MOBILE-CONTROLS.md](./SECURITY-MOBILE-CONTROLS.md))

1. **Biometric unlock** — **DONE (Milestone 3).** `androidx.biometric` + `BiometricPrompt`,
   the vault password wrapped under a Keystore key that requires `BIOMETRIC_STRONG`
   per use, with a **password fallback that always works** and graceful handling of a
   key invalidated by an enrolment / lock-state change (never locks the user out).
   `SecureVault.canAuthenticate/authenticate/enrollBiometric/biometricUnlock/disableBiometric`
   + JS wiring in `scripts/security.js`. Verified on an Android 14 emulator.

2. **FLAG_SECURE** — **DONE.** Set unconditionally in `MainActivity` (blocks
   screenshots + screen recording + recents thumbnail).

3. **Auto-lock** — **DONE.** 5-min idle + lock-on-background (1 s grace) via native
   lifecycle events → `chrome.storage.session` clear (the wallet's own lock path).

4. **Clipboard auto-clear** — **DONE.** `clearClipboardAfter` (native) armed from a
   patched `navigator.clipboard.writeText`; also fixes the wallet's copy buttons on
   Android (async Clipboard API is blocked in the WebView → execCommand fallback).

5. **Root / emulator warning** — **DONE.** `getDeviceIntegrity` → one-time, dismissible,
   non-blocking warning banner.

## 🔴 Before real funds

1. **Cleartext / network hygiene.** `allowBackup`/`dataExtractionRules` are **done** (item 0).
   Still to do: add a `network_security_config` if any RPC is `http:` (WebView currently
   allows mixed content per `capacitor.config.json`).

## 🟠 Feature parity (later milestones)

4. **WalletConnect v2** — **DONE (Milestone 4)** for EVM. The JS
   `@walletconnect/sign-client` wallet stack + a wallet-owned "Connect dApp" sheet;
   requests flow into the wallet's real signer with its decoded approval sheet.
   Verified on an Android 14 emulator ([WALLETCONNECT.md](./WALLETCONNECT.md)).
   *Remaining:* (a) **live relay not exercised** — needs a Reown projectId;
   (b) **QR scanning** deferred (paste-URI only); (c) namespaces are **EVM-only**
   (Solana/Cardano/XRP dApp support is a follow-up).
5. **Background work** — the MV3 service worker is gone. Cross-chain journey
   automation, price/route polling on a timer, and the approval flow (approval.html)
   need a replacement: a foreground task manager and/or `@capacitor/background-runner`
   + WorkManager. Today route/pending-job state that the worker used to advance
   will not progress on its own.
6. **Approvals UI** (`approval.html`) — **DONE (Milestone 4).** The extension's
   approval surface now renders on mobile as an in-page iframe overlay driven by
   `background.js` (see [ADAPTATIONS.md](./ADAPTATIONS.md) §4); WalletConnect
   signing requests open it with the decoded payload.
7. **Private Zcash** — **REMOVED from the mobile build (product decision).**
   Shielded Zcash cannot run in the Android system WebView — the threaded webzjs
   WASM needs `SharedArrayBuffer`/cross-origin isolation, which the WebView does
   not implement (COOP/COEP delivered but ignored; crbug 40914606 / 404645676,
   WontFix) — so it was pure dead weight (~58 MB, ~58% of the APK). The engine +
   screen are now **pruned** in `scripts/prepare-www.mjs`; the two UI entry points
   ("Private Zcash" in More tools, the `s-zcash` settings row) render **disabled**
   as an honest "Coming soon to mobile" item; the shim refuses the removed
   `zcash.html` route. Re-adding it should use the **native SDK** path, not the
   WASM engine — [docs/ZCASH-ANDROID-SDK-PLAN.md](./docs/ZCASH-ANDROID-SDK-PLAN.md).
   Full detail:
   [ADAPTATIONS.md](./ADAPTATIONS.md#6-private-zcash--removed-from-the-mobile-build-back-pocketed).
   Prior (now-removed) evidence: [emulator-evidence/zcash](./emulator-evidence/zcash).
8. **Prune unused bundles** — **PARTIAL (Zcash done).** `zcash-page.js` and the
   ~58 MB `zcash-engine/` are pruned from the mobile build. Still unpruned:
   `content.js`, `inpage.js`, and the two `.mp4` hero videos (25.9 MiB). Further
   video/asset compression can take the APK lower (see [RELEASE.md](./RELEASE.md) §5).

## 🟡 Platform / release

9. **iOS** — same Capacitor project, `npx cap add ios`; the shim is platform-neutral.
10. **Release build** — **DONE (Milestone 5).** Signed release AAB + APK with
    `minifyEnabled` + `shrinkResources` + R8 keep rules for the reflective
    Capacitor/Keystore/Tink/Biometric paths, and a release keystore held **outside**
    the repo. Full details, sizes, and reproduce steps: **[RELEASE.md](./RELEASE.md)**.
    No store submission. ⚠️ **Back up the keystore + password — losing them means no
    future updates.**
11. **Split APKs / ABI targeting** — **DONE (config) / N-A (size).** Per-ABI splits
    (`armeabi-v7a`, `arm64-v8a`, `x86_64`) + universal APK are enabled, but the app
    ships **zero native `.so`** (bulk is WASM in `assets/www`), so the split APKs are
    byte-identical — ABI splits do not reduce size here. See [RELEASE.md](./RELEASE.md) §4.
12. **DPR/safe-area polish** — `mobile.css` handles safe-area insets and full
    width; give the bottom nav a real height and verify on notched devices.

## 🟢 Verification gaps in this milestone

13. **On-device run** — the flow was verified in desktop Chromium with
    Node-backed mocks of `@capacitor/preferences` + `SecureVault` (see
    `test/smoke.mjs`). Because this build host has no Android emulator/device
    (no emulator binary, no system images — KVM is present but no AVD), the native
    Preferences **and** Keystore bridges were **not** exercised on real hardware.
    Install the APK on a physical Android phone (or an emulator) and re-run
    create/import/unlock, then inspect `shared_prefs/` — the exact commands are in
    [SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md#manual-on-device-test-steps).
14. **WASM under the Android WebView** — Chrome desktop instantiated both WASMs;
    confirm the same under the system WebView (`application/wasm` MIME is served
    by Capacitor's asset loader; the Emscripten loader falls back to ArrayBuffer
    instantiation if streaming fails).
