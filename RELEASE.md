# Starport Android — Release Packaging

Signed, release-ready build (AAB for the Play Store + a signed release APK).
Milestone 5. **Disposable test wallets only — nothing was submitted to any store.**

---

## 1. What ships

| Artifact | Path | Size | SHA-256 |
|---|---|---|---|
| **AAB (Play Store)** | `android/app/build/outputs/bundle/release/app-release.aab` | 95,790,888 B (91.35 MiB) | `257cf6f728e282a04a02032d7c28abf0f041cdd4c137f8f18ee91081d3c43ae8` |
| **Release APK (sideload)** | `android/app/build/outputs/apk/release/app-universal-release.apk` | 94,949,163 B (90.55 MiB) | `e6b16bbb7b20bc3c8203c0b235bcd7e3fc52ef057d60b4666a0a4af5a92d5f98` |
| Debug APK (reference) | `android/app/build/outputs/apk/debug/app-debug.apk` | 100,481,909 B (95.83 MiB) | `9fd4ab059b605e67bb2c7d6572c1ea45425058c40448422fbe71ad779725c24c` |

- `applicationId` `io.starport.mobile` · `versionCode` **1** · `versionName` **0.1.0** · label **Starport**
- minSdk 24 · targetSdk/compileSdk 36
- Signed with the release key (v2 APK Signature Scheme; AAB JAR-signed), cert valid to **2054-02-20**.

> **AAB vs APK size:** an AAB is *not* what a user downloads. Play/bundletool
> generates a device-specific APK at install time; for this app (no native code,
> no ABI/resource config splits) the delivered APK will be ≈ the universal APK
> size (~90.5 MiB). The raw AAB carries extra metadata/protobuf overhead.

### Versioning choice (documented)
`versionName = "0.1.0"` mirrors the wallet's own semver (`package.json` = 0.1.0;
`www/manifest.json` = `0.1.0.26`). Android `versionCode` is the Play Store's
monotonic integer and is **1** for this first upload. Bump `versionCode` for
every subsequent store upload; keep `versionName` in step with the web layer.

---

## 2. Build configuration (what changed)

`android/app/build.gradle`:

- **Release build type**
  - `minifyEnabled true` — R8 code shrinking/obfuscation.
  - `shrinkResources true` — strips unused resources.
  - Uses `proguard-android-optimize.txt` + the project's `proguard-rules.pro`.
- **Signing** — `signingConfigs.release` reads credentials from an **external**
  properties file (`/root/starport-keys/keystore.properties` by default, or the
  path in `$STARPORT_KEYSTORE_PROPS`). If absent (fresh clone / CI without
  secrets) the release variant builds **unsigned** instead of failing the build.
- **ABI splits** — `splits.abi` includes `armeabi-v7a`, `arm64-v8a`, `x86_64`
  (+ `universalApk true`). ⚠️ Gated behind `-PabiSplits` because AGP 8.x cannot
  build per-ABI split APKs and an AAB in the same invocation
  ([issuetracker 402800800](https://issuetracker.google.com/402800800)).
- **`packagingOptions`** — drops `META-INF/*.kotlin_module`.

`android/app/proguard-rules.pro` — keep rules for everything reached
reflectively: Capacitor plugins + `@PluginMethod`/`@Permission(Callback)`/
`@ActivityCallback`, Cordova compat, `io.starport.mobile.**` (SecureVault),
`androidx.security.crypto.**` + Tink + protobuf (EncryptedSharedPreferences),
`androidx.biometric.**`/`androidx.fragment.**`, WebView `@JavascriptInterface`
and `native` methods. Line numbers/annotations preserved for readable crashes.

`android/gradle.properties` — `org.gradle.jvmargs=-Xmx3072m` (R8 on a large
app needs headroom).

### Reproduce

```bash
cd /root/.openclaw/workspace/projects/starport-mobile/android

# Signed AAB for Play (splits off — required with AGP 8.x)
./gradlew clean bundleRelease -PabiSplits=false

# Signed release APK(s) — universal + per-ABI
./gradlew clean assembleRelease
```

Outputs land in `app/build/outputs/bundle/release/` and
`app/build/outputs/apk/release/`.

---

## 3. Signing & the keystore — 🔴 KEEP THIS SAFE

- **Keystore (SECRET, outside the repo):** `/root/starport-keys/starport-release.keystore`
- **Credentials (SECRET, outside the repo):** `/root/starport-keys/keystore.properties` (`chmod 600`)
- Alias: `starport-release` · PKCS12 · RSA 4096 · SHA384withRSA
- Certificate SHA-256: `8D:E8:FE:5F:99:DF:4E:79:5C:B2:CB:BA:ED:4A:61:B2:48:B2:6D:D5:25:86:60:1B:E2:57:53:E4:AF:86:CD:81`
- Valid: 2026-10-05 → **2054-02-20** (10,000 days)

To retrieve the password:
```bash
cat /root/starport-keys/keystore.properties   # contains storePassword / keyPassword
```

> ### 🛑 DO NOT LOSE THIS KEYSTORE OR ITS PASSWORD
> If you lose it you **can never publish an update** to this app under
> `io.starport.mobile` again — Play refuses an update signed with a different
> key. Back it up now (encrypted archive, off-host): the keystore file **and**
> `keystore.properties`. Do **not** commit either; `.gitignore` blocks
> `*.keystore`, `*.jks`, `keystore.properties`, `starport-keys/`.

---

## 4. Size analysis — what actually shrank vs. what is fixed

Controlled comparison, same asset tree (debug vs. release):

| Bucket | Debug | Release | Δ |
|---|---|---|---|
| **R8 — `classes*.dex`** (5 dex files → 1) | 4.10 MiB | 1.05 MiB | **−3.06 MiB** |
| **Asset recompression** (release deflate) | — | — | **≈ −2.0 MiB** |
| ↳ `popup.js` | 2.58 | 2.01 | −0.57 |
| ↳ `wallet-core.wasm` | 4.24 | 3.78 | −0.47 |
| ↳ `background.js` | 1.13 | 0.79 | −0.34 |
| ↳ `zcash …bg.wasm` | 52.83 | 52.52 | −0.32 |
| ↳ `cardano …bg.wasm` | 0.92 | 0.79 | −0.13 |
| **`resources.arsc` shrinkage** | 0.36 | 0.28 | −0.08 |
| **Removed debug-only entries** (407 files incl. duplicate dex, splash variants) | 0.58 | 0 | −0.58 |
| **ABI splits** | — | — | **0** (no native `.so`) |
| **Total APK** | **95.83 MiB** | **90.55 MiB** | **−5.28 MiB (−5.5%)** |

Against the originally-reported **98 MiB** debug APK: **−8.0%** (the 98 MiB APK
was built from an earlier, now-regenerated `www/`; the reproducible same-tree
baseline is 95.83 MiB).

### What is FIXED (cannot be shrunk by build config) — 88% of the APK
| Item | Stored in APK | Note |
|---|---|---|
| `zcash-engine/webzjs_wallet_bg.wasm` | **52.52 MiB** | WASM engine, already deflate-8% — incompressible |
| `assets/starport-orbit.mp4` | 17.63 MiB | used by `walletCinema.js` (brand motion) |
| `assets/starport-flight.mp4` | 8.29 MiB | used by `walletCinema.js` |
| `assets/portal-frame.png` | 1.58 MiB | referenced asset |
| **subtotal** | **80.02 MiB = 88.4%** | |

**There are zero native `.so` files in the APK** (Capacitor 8 + AndroidX are
pure Java/Kotlin here), so `abiFilters`/ABI splits are a **no-op for size** — the
four split APKs are byte-identical (`e6b16bbb…`). They are still enabled for
sideloading hygiene and future native deps.

### Where the remaining savings are (product decisions, not build config)
- ~~**Prune the 58 MiB Zcash engine** → APK ~38 MiB (see §5).~~ **✅ DONE** —
  applied in §5; the table above is the pre-prune (Milestone-5) baseline.
- **Prune/stream the two hero `.mp4`s (25.9 MiB) + `portal-frame.png`** → a
  further ~25 MiB (decode to WebP / ship the motion as a compressed asset /
  lazy-download).
- Together: **~29 MiB APK** with v1 feature set intact.

---

## 5. ✅ APPLIED — the 58 MiB Zcash engine was pruned

**Product decision (applied):** shielded Zcash is back-pocketed for mobile, and
the engine was removed from the mobile build. The Chrome extension keeps Zcash;
only this Android build loses it.

Rationale (why it was dead weight):
- **It could never start on Android.** The threaded webzjs WASM needs
  `SharedArrayBuffer` / cross-origin isolation, which the Android system WebView
  does not implement (COOP/COEP delivered but ignored; crbug 40914606 / 404645676,
  WontFix). No user could ever reach shielded Zcash in this build.
- **It was the single biggest driver** — 52.5 MiB of 90.5 MiB (**58%**).
- **Shielded Zcash is not required for v1.** The v1 wallet's core promise is
  self-custody across X1/Solana/EVM/Sui/Tron/Bitcoin + Teleporter routing.

What was done:
- `scripts/prepare-www.mjs` now deletes `www/zcash-engine/`, `www/zcash.html`,
  `www/zcash.css` and `www/zcash-page.js` after the extension `dist/` copy, and
  **fails the build if any Zcash artifact leaks back in**.
- The two UI entry points ("Private Zcash" in More tools; the `s-zcash` settings
  row) render **disabled** as an honest "Coming soon to mobile" item via
  `scripts/shim.js`; the shim also refuses the removed `zcash.html` route.
- Removed: `scripts/zcash-mobile.js`, `CrossOriginIsolatedWebViewClient.java`, the
  `MainActivity.onBackPressed` Zcash case, and `test/zcash-emulator-verify.mjs`.

Re-adding it should go through the **native SDK** path, not the WASM engine —
[docs/ZCASH-ANDROID-SDK-PLAN.md](./docs/ZCASH-ANDROID-SDK-PLAN.md).

The remaining size levers (unchanged): the two hero `.mp4`s (25.9 MiB) +
`portal-frame.png`, and pruning `content.js`/`inpage.js`.

---

## 6. On-device verification (signed release APK)

Installed the signed release APK on the Android 14 emulator (`starport_test`)
and ran the CDP regression harness (`test/release-verify.mjs`). **ALL CHECKS
PASSED:**

| # | Check | Result |
|---|---|---|
| 1 | chrome.* shim + security layer + native `SecureVault` plugin present (Capacitor survives R8) | ✅ |
| 2 | Device-integrity (root/emulator) warn-only banner | ✅ |
| 3 | `FLAG_SECURE` set; `screencap` of app is 100% black (control: Settings captures) | ✅ |
| 4 | **CREATE** disposable wallet (24-word BIP-39 → quiz → password) → Home | ✅ |
| 5 | Keystore vault **ciphertext-only** — no plaintext key names/values; absent from plain Preferences | ✅ |
| 6 | **Biometric** enroll + unlock + cancel-path + password fallback (androidx.biometric survives R8) | ✅ |
| 7 | Auto-lock on background | ✅ |
| 8 | Idle auto-lock | ✅ |
| 9 | Clipboard auto-clear (execCommand fallback + native clear event) | ✅ |
| — | **Cold restart** (`force-stop` + relaunch) → **unlock screen** (vault persisted) | ✅ |

R8-proof detail: `starport_secure_vault.xml` (2094 B) holds Tink AES-256-SIV'd
key names + AES-256-GCM ciphertext + the `…encrypted_prefs_key_keyset__` /
`…value_keyset__` blobs; `grep` for mnemonic words across
`/data/data/io.starport.mobile` = **no matches**; Tink
`com.google.crypto.tink.aead.AesGcmKeyManager` + `androidx.biometric.BiometricPrompt`
+ `androidx.security.crypto.EncryptedSharedPreferences` + `io.starport.mobile.SecureVaultPlugin`
all present in `mapping.txt` and functional at runtime.

Evidence: `emulator-evidence/release/*.png` + `RESULTS.json`.

Note: the release APK is **non-debuggable** (correct) — `adb shell run-as` is
denied, so private files were inspected via `adb root` (emulator only).

---

## 7. Open items (not done here — by design)
- **No store submission, no push** (per task).
- Zcash/asset pruning is a product decision (§5) — not applied.
- Consider a `network_security_config` if any RPC is cleartext (follow-ups §1).
- `androidx.security:security-crypto` is deprecated upstream (follow-ups §0) —
  plan a direct `KeyGenParameterSpec` AES-GCM replacement.
