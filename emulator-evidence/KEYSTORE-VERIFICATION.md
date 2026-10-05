# Starport Android Keystore — on-device (emulator) verification

**Date:** 2026-10-05 · **Host:** frankie.x1scroll.io · **Result: PASS**

The previously-unproven device-level Keystore path now runs for real. A wallet was
created on an Android 14 emulator, and every at-rest assertion holds.

## Environment (exact versions)
- KVM: usable — `/dev/kvm` present, `kvm_amd` loaded, CPU flag `svm`.
- SDK root: `/opt/android-sdk`
  - cmdline-tools: `latest`
  - emulator: **37.2.12.0** (build_id 16428233)
  - platform-tools: **37.0.1**
  - system image: **system-images;android-34;google_apis;x86_64** (rev r14)
- AVD: **starport_test** (device `pixel_6`), Android **14 (SDK 34)**, `x86_64`
- Boot: headless `-no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot -accel on`
- Full boot `sys.boot_completed=1` in ~20 s (KVM-accelerated).
- APK: `app-debug.apk` installed as `io.starport.mobile`; launched; **no FATAL/crash**.

Driving method: Capacitor sets `webContentsDebuggingEnabled=true`, so the WebView was
driven over **Chrome DevTools Protocol** (`adb forward … webview_devtools_remote`) —
deterministic clicks/reads instead of blind `input tap`. The *real* native
`SecureVault` plugin is on the bridge (`isAvailable → {available:true}`), so this still
exercises the real Keystore path end-to-end.

## Keystore verification — THE CORE RESULT

Created a disposable wallet (24-word BIP-39 → quiz → password `Starport-Test-123` → Home).

| Check | Result |
|---|---|
| `shared_prefs/starport_secure_vault.xml` exists | ✅ (2086 B) |
| Its values are **base64 ciphertext only** (AES-256-GCM values, AES-256-SIV'd key names, Tink keysets) | ✅ |
| Plain `shared_prefs/CapacitorStorage.xml` contents | ✅ ONLY `starport_active_account` |
| `grep -R "starport_vault" shared_prefs` | ✅ **not found** (VAULT-NOT-IN-PLAINTEXT) |
| `grep -R "starport_accounts" shared_prefs` | ✅ not found |
| Mnemonic words / vault key anywhere in `/data/data/io.starport.mobile` | ✅ **no matches** |
| localStorage mirror `starport_mobile_ls_cache_v1` | ✅ only `{"starport_active_account":"acct_main"}` |
| Native `SecureVault.keys()` | ✅ `[starport_vault, starport_has_passphrase, starport_accounts]` |
| Native `Preferences.keys()` | ✅ `[starport_active_account]` |
| `SecureVault.get('starport_vault')` | ✅ sealed blob `{"v":1,"salt":…,"iv":…,"ciphertext":…}` — no plaintext words |
| Keystore alias `__androidx_security_master_key__` in `/data/misc/keystore/persistent.sqlite` | ✅ present |
| **Cold restart** (`am force-stop` + `am start`) | ✅ shows **UNLOCK** screen (`#pw`/`#go`), NOT onboarding |
| Unlock with password → Home | ✅ 12 asset rows (XNT/X1, ETH/Ethereum, …) |

### Negative control (proves allowBackup=false + app-scoped key)
- `adb uninstall` → Keystore alias **purged** (count 0).
- Reinstall + launch → **onboarding** (vault GONE; no restore). Fresh stores empty
  (`SecureVault.keys()=[]`, `Preferences.keys()=[]`) — only the empty Tink keysets.

## Evidence files (this dir)
- `01-onboarding.png` — create/import
- `02-mnemonic.png` — 24-word phrase
- `03-home.png` — post-create Home
- `04-post-restart-unlock.png` — cold restart → unlock screen
- `05-post-unlock-home.png` — unlock → Home
- vault file SHA-256: `79d51158442cb5b23a619c74f90ccc4f2a6314eeabfc0966c128153a59dbd41e`

## Honest caveats
- The emulator has **no StrongBox**; `keystore2` reports security level
  `TRUSTED_ENVIRONMENT` and logs `ROLLBACK_RESISTANCE_UNAVAILABLE` → the MasterKey is
  TEE-emulated/software-backed here, not hardware StrongBox. It still never appears in
  `shared_prefs` (only wrapped keyset blobs do). On a TEE/StrongBox device it is
  hardware-backed by the same code path.
- Balances showed `—`/USD 0.00 because the emulator has limited egress to the RPC
  endpoints; the UI rendered fully regardless. Not a crash.
- The sealed blob in SecureVault is the app-layer vault (PBKDF2-600k + AES-GCM); the
  Keystore (EncryptedSharedPreferences) is the **second** at-rest layer. Both confirmed.
- Disposable test wallet only. Nothing pushed, nothing submitted to any store.
