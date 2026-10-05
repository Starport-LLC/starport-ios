# Starport Mobile (Android)

Capacitor shell that wraps the existing **Starport** Chrome MV3 self-custody
wallet (`../starport-extension`) into a native Android app.

**Milestone 1 (this build): a working debug APK that runs the real wallet UI.**

- Built APK: `android/app/build/outputs/apk/debug/app-debug.apk` — **95 MB**
- `sha256: 39449388b88556d15f22d905727bdb9ea14477625725c47249393c8923f27ecc`
- Web layer: the extension's built `dist/` copied verbatim into `www/` (the same
  `popup.js`, `wallet-core.wasm`, `cardano_serialization_lib_bg.wasm`,
  `zcash-engine/`, icons, assets) plus a `chrome.*` shim and a mobile `index.html`.
- Package: `io.starport.mobile` · minSdk 24 · target/compileSdk 36 · Capacitor 8.5.2.

> ⚠️ **Disposable test wallets only.** This is a development milestone. Do not
> put real funds in it. Keys are encrypted with the extension's PBKDF2-600k vault
> and stored in `@capacitor/preferences` (plain SharedPreferences) — see
> *Follow-ups* for the Android Keystore work that must land before real use.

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
├── test/
│   ├── smoke.mjs              # end-to-end wallet flow in Chromium (create/import/persist/unlock)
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
| **Persistence** via `chrome.storage.local` → Preferences | ✅ (survived a `localStorage` wipe → re-hydrated from the Preferences backend) |
| **Lock/Unlock** (reload → password → Home) | ✅ |
| **Import** existing mnemonic → Home | ✅ |
| Console | 0 non-network errors (network errors are the deliberately-blocked RPC calls) |

## Documentation

- **[ADAPTATIONS.md](./ADAPTATIONS.md)** — exactly what was shimmed/stubbed and why.
- **[FOLLOW-UPS.md](./FOLLOW-UPS.md)** — what's left before this is a real wallet.
