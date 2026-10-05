# Starport Mobile (Android)

Capacitor shell that wraps the existing **Starport** Chrome MV3 self-custody
wallet (`../starport-extension`) into a native Android app.

**Milestone 2 (this build): + Android Keystore encryption-at-rest for the vault.**

- Built APK: `android/app/build/outputs/apk/debug/app-debug.apk` — **~98 MiB**
- `sha256: f4e37c2c3b5c3f5bc99aa01aca89cee83527fcb8795901601791052560590d6a`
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
> wrapped at rest by the Android Keystore, and `allowBackup` is off — but the
> device-level Keystore path has **not yet been exercised on real hardware**
> (no emulator on the build host). Verify on a device before trusting it.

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
│   ├── prepare-www.mjs        # dist/ -> www/ + inject shim + index.html
│   └── shim.js                # the chrome.* -> Capacitor compatibility layer
├── www/                       # assembled web layer (generated; = extension dist + shim)
├── android/                   # Capacitor Android project (gradle)
│   └── app/src/main/java/io/starport/mobile/
│       ├── MainActivity.java          # registers the SecureVault plugin
│       └── SecureVaultPlugin.java     # EncryptedSharedPreferences (Keystore) bridge
├── test/
│   ├── smoke.mjs              # end-to-end wallet flow in Chromium (create/import/persist/unlock/migrate)
│   └── shots.mjs              # screenshot evidence generator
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

> The JS routing is covered by the harness; the **native Keystore path itself is
> not** (no emulator on the build host). Manual on-device steps are in
> [SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md#manual-on-device-test-steps).

## Documentation

- **[ADAPTATIONS.md](./ADAPTATIONS.md)** — exactly what was shimmed/stubbed and why.
- **[SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md)** — the Keystore/at-rest encryption layer, its exact scheme, and on-device verification steps.
- **[FOLLOW-UPS.md](./FOLLOW-UPS.md)** — what's left before this is a real wallet.
