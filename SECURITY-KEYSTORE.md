# SECURITY — Android Keystore at-rest encryption for the wallet vault

**Status:** implemented; **verified on-device on an Android 14 emulator** — see
[emulator-evidence/KEYSTORE-VERIFICATION.md](./emulator-evidence/KEYSTORE-VERIFICATION.md)
(ciphertext-only vault, restart+unlock, negative control). *Honest verification
status* below is kept for historical context.

> **Milestone 3** adds the biometric / FLAG_SECURE / auto-lock / clipboard / root-warning
> controls on top of this store — see
> [SECURITY-MOBILE-CONTROLS.md](./SECURITY-MOBILE-CONTROLS.md).

---

## Why

The Starport wallet vault was already encrypted at the **application layer**:
`vault.ts` seals the BIP-39 mnemonic with **PBKDF2-SHA256 @ 600,000 iterations +
AES-256-GCM**, keyed by the user's password. That is good — but the *sealed blob*
was persisted through the `chrome.storage.local` shim →
`@capacitor/preferences`, which writes **plain `SharedPreferences`**. So at the
OS-storage layer the vault sat in cleartext (well: password-ciphertext). An
attacker who dumps the app's private storage (`/data/data/io.starport.mobile/`,
via a rooted device / backup / forensic image) obtains that ciphertext and can
**brute-force it offline** if the password is weak.

This change adds a **second, independent layer of encryption at rest**, keyed by
a hardware-backed key that never leaves the device. Both layers must now fall for
the seed to leak.

## What was added

```
JS wallet code (unmodified popup.js)
        │  chrome.storage.local.get/set/remove/clear
        ▼
scripts/shim.js  ── isSensitive(key)? ──┬── no  ──►  @capacitor/preferences  ──► PLAIN SharedPreferences
        │                               │              (UI state, caches, settings)
        │                               └── yes ──►  SecureVault (native plugin)
        │                                              │
        │                                              ▼
        │                                   androidx.security.crypto.EncryptedSharedPreferences
        │                                              │
        │                                              ▼
        │                                   MasterKey (AES-256-GCM) in the Android Keystore
        │                                              (StrongBox / TEE-backed when available)
        ▼
in-memory Map (authoritative working set for the session)
```

### 1. Native plugin — `SecureVaultPlugin.java`

`android/app/src/main/java/io/starport/mobile/SecureVaultPlugin.java`
(`@CapacitorPlugin(name = "SecureVault")`, registered in `MainActivity.onCreate`
via `registerPlugin(SecureVaultPlugin.class)` before `super.onCreate`).

JS surface mirrors `@capacitor/preferences` exactly (`get/set/remove/clear/keys`,
plus `isAvailable` for diagnostics), so the shim can treat the two backends
interchangeably. Values are strings (the shim JSON-encodes them, as it already did
for Preferences).

### 2. Exact encryption scheme

| Layer | Algorithm |
|-------|-----------|
| Vault master key ("MasterKey") | **AES-256-GCM**, generated in and never extracted from the **Android Keystore** (`MasterKey.KeyScheme.AES256_GCM`); alias `__androidx_security_master_key__` |
| Names of stored prefs | **AES-256-SIV** (`PrefKeyEncryptionScheme.AES256_SIV`) — deterministic authenticated encryption of key names |
| Values of stored prefs | **AES-256-GCM** (`PrefValueEncryptionScheme.AES256_GCM`) |
| File | `starport_secure_vault.xml` in the app's `shared_prefs/`, distinct from Preferences' `CapacitorStorage.xml` |
| Fallback | On devices without a hardware-backed keystore the key is software-backed **inside the Keystore** (still not on disk in the clear); StrongBox/TEE is used automatically when present |

This is `androidx.security:security-crypto:1.1.0`. We deliberately did **not**
hand-roll Keystore AES-GCM — this library is the standard, well-vetted path.

> ⚠️ **Upstream deprecation:** Google has deprecated `androidx.security:security-crypto`
> (the `EncryptedSharedPreferences` / `EncryptedFile` APIs). It still works and is
> still the smallest correct implementation, but it is no longer actively
> developed. A future hardening pass should consider replacing the wrapping step
> with a direct `KeyGenParameterSpec` AES-GCM key + per-value AEAD, or a maintained
> alternative. Tracked in FOLLOW-UPS.

### 3. Which keys are encrypted (routing rules)

`isSensitive(key)` in `scripts/shim.js` returns true for:

- an **explicit allowlist**: `starport_vault`, `starport_accounts`,
  `starport_passphrase_blob`, `starport_has_passphrase`,
  `starport_trongrid_key`, `starport_unisat_key`; **plus**
- a **name pattern** so future secret keys are covered by default:
  `/(^|_)(vault|mnemonic|seed|passphrase|privkey|rawkey|secret|api_?key|key)(_|$)/i`.

Everything else — `starport_active_account`, `starport_chain_state`,
`starport_lock_minutes`, RPC overrides, route/pending caches, `*_meta_*` — stays
in **plain Preferences** (unchanged behaviour, no cost). The in-memory
`storage.session` area (which holds the *decrypted* mnemonic for the session) was
already memory-only and is still never written to disk.

`chrome.storage` semantics are preserved exactly: `get` (string | array | object |
null), `set` with `undefined` ⇒ delete, `remove`, `clear`, `getBytesInUse`, and
`onChanged` fan-out with `{oldValue,newValue}` per key. The wallet code is
untouched.

### 4. The localStorage cold-start mirror no longer caches secrets

The shim keeps a `localStorage` mirror (`starport_mobile_ls_cache_v1`) as a fast,
race-free cold-start cache. That mirror is *also* a plain file on disk, so
`sensitive` keys are now **excluded from it**. On upgrade, if a secret is found in
a legacy mirror or in plain Preferences, hydration **migrates it into SecureVault
and purges the plaintext copy** — so an existing install self-heals.

### 5. Backups disabled

`android/app/src/main/AndroidManifest.xml`:
`android:allowBackup="false"`, `android:fullBackupContent="false"`, and
`android:dataExtractionRules="@xml/data_extraction_rules"` (a rules file that
excludes every domain from cloud backup and device transfer). Rationale: the
Keystore key is *not* backed up, so a restored blob would be undecryptable anyway,
and cloud-backing-up the encrypted blob only widens exposure.

## Verification — build evidence

`npm run apk` → **BUILD SUCCESSFUL**.

- APK: `android/app/build/outputs/apk/debug/app-debug.apk`
- Size: **103,213,951 bytes (≈ 98 MiB)**
- SHA-256: `f4e37c2c3b5c3f5bc99aa01aca89cee83527fcb8795901601791052560590d6a`
- `SecureVaultPlugin.java` compiled (`:app:compileDebugJavaWithJavac`); the *only*
  note is the expected `deprecated API` warning (the security-crypto library).
- Verified inside the packaged APK:
  - Manifest: `android:allowBackup=false`, `fullBackupContent=false`,
    `dataExtractionRules=@xml/…`.
  - `res/xml/data_extraction_rules.xml` packaged.
  - `classes.dex` contains `io/starport/mobile/SecureVaultPlugin`, referenced from
    `MainActivity`, plus `androidx/security/crypto/EncryptedSharedPreferences`,
    `MasterKey`, and the Tink classes it depends on.
  - String constants present: `starport_secure_vault`, `__androidx_security_master_key__`.

### Harness evidence (`node test/smoke.mjs`)

The harness now mocks **both** backends as independent Node-backed maps (so they
survive page reloads independently, like real SharedPreferences vs the Keystore
file). Checks that pass:

- create → Home, `vault written to SecureVault` ✅
- `vault ABSENT from plain Preferences` ✅ (prefs only holds `starport_active_account`)
- `localStorage mirror excludes the vault blob` ✅
- reload after wiping `localStorage` → **unlock screen** (vault re-hydrated from
  the SecureVault backend) ✅
- unlock → Home ✅ · import → Home ✅ · 0 non-network console errors ✅

> This proves the **routing, persistence and plaintext-absence logic in JS**. It
> does **not** exercise the real Android Keystore (the mock is a Map). See below.

## Honest verification status (read this)

**The device-level Keystore path is NOT verified on this host.** The build host has
no Android emulator binary and no system images installed (KVM exists, but no AVD),
so the native plugin was **not executed on a device**. What is proven is: the
plugin compiles and packages, the manifest flags are correct, and the JS routing
persists the vault through a Keystore-shaped backend and keeps it out of plain
storage. What is *not* proven on hardware: that `EncryptedSharedPreferences`
actually creates its keyset and round-trips on a real device.

### Manual on-device test steps

Prereqs: a physical Android device (or an emulator with a system image) with USB
debugging; `adb` from `/opt/android-sdk/platform-tools`.

```bash
# 1. Install
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# 2. Create a THROWAWAY wallet in the app: create/import → set password → Home.
#    Then fully close the app from recents.

# 3. Relaunch. Expect the UNLOCK screen (vault persisted). Enter the password → Home.
#    => proves the encrypted round-trip across an app restart.

# 4. Inspect what is actually on disk (debug build => run-as works):
adb shell run-as io.starport.mobile ls -l shared_prefs
adb shell run-as io.starport.mobile cat shared_prefs/starport_secure_vault.xml
adb shell run-as io.starport.mobile cat shared_prefs/CapacitorStorage.xml

# 5. ASSERT:
#    - starport_secure_vault.xml exists (Keystore-backed file).
#    - Its <string> values are BASE64 CIPHERTEXT, not readable vault JSON/words.
#    - CapacitorStorage.xml does NOT contain "starport_vault" (nor accounts/passphrase).
#    - grep -R the whole shared_prefs dir for a mnemonic word / "starport_vault"
#      => must come back empty.
adb shell run-as io.starport.mobile sh -c 'grep -R "starport_vault" shared_prefs || echo VAULT-NOT-IN-PLAINTEXT'

# 6. (Negative control) Uninstall/reinstall and confirm the vault is GONE
#    (allowBackup=false => nothing restored). Recovering the old vault should be
#    impossible without re-importing the seed.
```

Also verify the *key* is hardware-bound: on a device with a TEE/StrongBox,
`adb shell dumpsys keystore` (or the "Android Keystore" view in a forensic dumper)
should show the alias `__androidx_security_master_key__`. Absent a TEE, the key is
software-backed within the Keystore — still not recoverable from `shared_prefs`.

## Follow-up (NOW IMPLEMENTED — Milestone 3): biometric unlock

This was deferred in Milestone 2; it is now **implemented and verified** — see
[SECURITY-MOBILE-CONTROLS.md](./SECURITY-MOBILE-CONTROLS.md#1-biometric-unlock-fingerprint--face)
for the shipped design (BIOMETRIC_STRONG key, password fallback, key-invalidation
handling). The original plan is kept below for reference.

Original planned design:

1. Add `androidx.biometric:biometric:1.1.0`.
2. Add a `SecureVault.authenticate()` method using `BiometricPrompt`
   (`BiometricManager.canAuthenticate(BIOMETRIC_STRONG | DEVICE_CREDENTIAL)` to
   gate availability).
3. Gate the key: build the MasterKey with
   `MasterKey.Builder(...).setUserAuthenticationRequired(true)
   .setUserAuthenticationValidityDurationSeconds(0)` so the Keystore requires a
   fresh auth for every use, then call `authenticate()` before any vault
   read/write in the shim. Handle `UserNotAuthenticatedException` by prompting.
4. Provide a fallback (device credential / password) so a user with no enrolled
   biometric is never locked out, and a settings toggle to enable/disable.
5. Verify on-device: enroll a fingerprint, enable the toggle, cold-start, and
   confirm the prompt appears before Home; confirm declining keeps the vault sealed.

Until this lands, the at-rest Keystore encryption above is the security control;
biometric is a *convenience/possession* factor, not a replacement for the password.
