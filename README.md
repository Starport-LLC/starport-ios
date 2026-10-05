# Starport Mobile (Android)

Capacitor shell that wraps the existing **Starport** Chrome MV3 self-custody
wallet (`../starport-extension`) into a native Android app.

**Milestone 3 (this build): + mobile security controls — biometric unlock,
FLAG_SECURE, auto-lock, clipboard auto-clear, root warning — all verified on an
Android 14 emulator.** (Milestone 2 added Android Keystore encryption-at-rest.)

- Built APK: `android/app/build/outputs/apk/debug/app-debug.apk` — **~98 MiB**
- `sha256: b329a34b5f7acad453037b130285d087e64b2b50e501179336dcd8c03a5feffa`
- On-device evidence: **[emulator-evidence/m3/VERIFICATION.md](./emulator-evidence/m3/VERIFICATION.md)**
- Web layer: the extension's built `dist/` copied verbatim into `www/` (the same
  `popup.js`, `wallet-core.wasm`, `cardano_serialization_lib_bg.wasm`,
  `zcash-engine/`, icons, assets) plus a `chrome.*` shim and a mobile `index.html`.
- Secrets (the sealed vault blob, account registry, passphrase, API keys) are now
  routed by the shim into a native **`SecureVault`** Capacitor plugin backed by
  **`EncryptedSharedPreferences` + an Android-Keystore `MasterKey`** — i.e. the
  vault is encrypted at rest a second time with a hardware-bound key. UI state
  stays in plain Preferences. See **[SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md)**.
- Package: `io.starport.mobile` · minSdk 24 · target/compileSdk 36 · Capacitor 8.5.2.

> ⚠️ **Disposable test wallets only.** This is a development milestone. Do not
> put real funds in it. Keys are password-encrypted (PBKDF2-600k + AES-GCM) **and**
> wrapped at rest by the Android Keystore, `allowBackup` is off, and the mobile
> security controls are in place. The native paths (Keystore, BiometricPrompt,
> FLAG_SECURE, lifecycle, clipboard) have been **exercised on an Android 14
> emulator** ([m3 verification](./emulator-evidence/m3/VERIFICATION.md)); real
> hardware still differs (virtual sensor, emulated TEE). Verify on a device before
> trusting it.

---

## Build

Prerequisites: JDK 21, Android SDK (platform 36, build-tools 36), Node 20+.

```bash
# from projects/starport-mobile
npm install                 # capacitor + preferences
npm run sync                # prepare www/ from ../starport-extension/dist + cap sync
npm run apk                 # -> android/app/build/outputs/apk/debug/app-debug.apk
#   or: npm run build        # cap build android (release APK)
```

`npm run sync` = `prepare:www` (resolve `../starport-extension/dist` → `www/`,
inject shim + mobile CSS + `index.html`) then `cap sync android`.

Env used for this build:

```bash
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export ANDROID_HOME=/opt/android-sdk ANDROID_SDK_ROOT=/opt/android-sdk
export PATH=$PATH:/opt/android-sdk/platform-tools
```

The extension source is **never modified**; `www/` is assembled by copy.

## Layout

```
starport-mobile/
├── capacitor.config.json     # appId/appName/webDir + android config
├── scripts/
│   ├── prepare-www.mjs        # dist/ -> www/ + inject shim + security + index.html
│   ├── shim.js                # the chrome.* -> Capacitor compatibility layer
│   └── security.js            # biometric / auto-lock / clipboard / root-warn layer
├── www/                       # assembled web layer (generated; = extension dist + shim)
├── android/                   # Capacitor Android project (gradle)
│   └── app/src/main/java/io/starport/mobile/
│       ├── MainActivity.java          # registers the SecureVault plugin
│       └── SecureVaultPlugin.java     # EncryptedSharedPreferences (Keystore) bridge
├── test/
│   ├── smoke.mjs              # end-to-end wallet flow in Chromium (create/import/persist/unlock/migrate)
│   ├── shots.mjs              # screenshot evidence generator
│   ├── cdp.mjs                # raw CDP client for the Android WebView
│   ├── emulator-verify.mjs    # on-device verification of all 5 security controls
│   └── biometric-invalidation.mjs  # biometric key-invalidation / key-loss safety
├── emulator-evidence/m3/      # on-device screenshots + VERIFICATION.md + RESULTS.json
└── evidence-0*.png            # onboarding / mnemonic / verify / home screenshots
```

## What runs in the app (verified)

Verified end-to-end by `node test/smoke.mjs` (real `www/` bundle in Chromium with a
Node-backed mock of `@capacitor/preferences`, all network blocked):

| Flow | Result |
|------|--------|
| App loads, onboarding renders | ✅ (no uncaught page errors) |
| **Create** wallet (24-word BIP-39 → quiz → password) | ✅ |
| WalletCore WASM init + all-chain address derivation | ✅ |
| **Home** multi-chain asset list renders | ✅ 12 rows, total `USD0.00` |
| **Persistence** via `chrome.storage.local` → `SecureVault` (secret) / Preferences (UI state) | ✅ (vault absent from plain Preferences **and** the localStorage mirror; survived a `localStorage` wipe → re-hydrated from the Keystore-backed backend) |
| **Upgrade migration** (legacy plaintext secret → SecureVault, plaintext purged) | ✅ |
| **Lock/Unlock** (reload → password → Home) | ✅ |
| **Import** existing mnemonic → Home | ✅ |
| Console | 0 non-network errors (network errors are the deliberately-blocked RPC calls) |

On-device (Android 14 emulator, via CDP — `node test/emulator-verify.mjs`): create/
import/unlock pass, the Keystore vault is ciphertext-only, and all five Milestone-3
security controls behave as specified. See
[emulator-evidence/m3/VERIFICATION.md](./emulator-evidence/m3/VERIFICATION.md) and
[SECURITY-MOBILE-CONTROLS.md](./SECURITY-MOBILE-CONTROLS.md).

## Documentation

- **[ADAPTATIONS.md](./ADAPTATIONS.md)** — exactly what was shimmed/stubbed and why.
- **[SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md)** — the Keystore/at-rest encryption layer, its exact scheme, and on-device verification steps.
- **[SECURITY-MOBILE-CONTROLS.md](./SECURITY-MOBILE-CONTROLS.md)** — biometric unlock (safety design), FLAG_SECURE, auto-lock, clipboard auto-clear, root warning.
- **[emulator-evidence/m3/VERIFICATION.md](./emulator-evidence/m3/VERIFICATION.md)** — on-device verification results + screenshots.
- **[FOLLOW-UPS.md](./FOLLOW-UPS.md)** — what's left before this is a real wallet.
