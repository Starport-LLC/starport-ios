# Zcash Android SDK Integration Plan (scoping pass)

**Status:** SCOPING / DESIGN ONLY — no build files changed, no plugin implemented.
**Author:** subagent `zcash-android-sdk-scope`
**Date:** 2026-10-05
**Repo:** `starport-mobile` (Capacitor 8.5.2, `io.starport.mobile`)

> **Update (2026-10-05):** the webzjs WASM engine has been **removed from the
> mobile build** (product decision — it cannot run in the Android system WebView).
> `scripts/prepare-www.mjs` prunes `www/zcash-engine/` + the Zcash screen, and the
> UI entry points render disabled ("Coming soon to mobile"). This document is the
> forward plan for re-adding shielded Zcash the *native* way; its references to the
> old `www/zcash-engine/` bundle describe the pre-prune state.

---

## 1. Headline verdict

> **The official SDK already supports Ironwood (NU6.3) — including the Orchard→Ironwood
> migration engine. We do NOT need to wait for it.**

| Question | Answer |
|---|---|
| Latest **published** version | **`3.0.0`** (Maven Central, released **2026-08-25**) |
| Coordinates | `cash.z.ecc.android:zcash-android-sdk:3.0.0` (`.aar`) |
| Consumer code | `implementation("cash.z.ecc.android:zcash-android-sdk:3.0.0")` |
| Ironwood / NU6.3 | **Supported since `2.7.0` (2026-08-20)**; `3.0.0` adds the ZIP-318 migration engine |
| Emits v6 Ironwood txs? | **Yes** — proves the Ironwood bundle in a PCZT and signs v6 txs |
| Orchard→Ironwood migration | **Yes** — `Synchronizer.proposeOrchardToIronwoodMigration` + `OrchardMigrationSdk` (3.0.0) |
| Unreleased master | `3.0.2` (snapshot, `IS_SNAPSHOT=true`) — not on Maven yet |

**The task's premise ("the SDK may still be Orchard/Sapling-only") is out of date.** The
published `3.0.0` is fully NU6.3-aware. The only "Ironwood lag" left is *bug-fix* lag
between the released `3.0.0` and the unreleased `3.0.2` on `master`.

### Evidence (from `github.com/zcash/zcash-android-wallet-sdk`)

- `gradle.properties`: `LIBRARY_VERSION=3.0.2`, `IS_SNAPSHOT=true`.
- `maven-metadata.xml` (repo1.maven.org): `<latest>3.0.0</latest> <release>3.0.0</release>`,
  `lastUpdated=20260825234718`. Git tag `v3.0.0` exists on origin.
- `CHANGELOG.md` `## [2.7.0] - 2026-08-20` → *"Ironwood (NU6.3) shielded pool support:
  the SDK exposes the Ironwood pool (balance, subtree roots, sync) … creates Ironwood
  proofs when proving a PCZT … Hardware wallets can sign the resulting **v6
  transactions**"* + `proposeOrchardToIronwoodMigration`.
- `CHANGELOG.md` `## [3.0.0] - 2026-08-25` → adds `OrchardMigrationSdk`, a ZIP-318
  planning/signing/driving engine, and `Synchronizer.broadcaster`.
- `backend-lib/Cargo.toml` (master): `orchard = "0.15"`,
  `zcash_pool_migration = { version = "0.1.0", features = ["wallet"] }`,
  `pczt 0.9.0`, `zcash_client_backend 0.24.0`, `zcash_client_sqlite 0.22.0`,
  `zcash_primitives/proofs 0.30`, `zcash_protocol 0.10`.
  Comment: *"Ironwood (NU6.3): resolves from crates.io — the published 0.15.4 carries
  the ZIP 374 support."* There is **no** git `[patch.crates-io]` pin on master — the
  Ironwood crates come straight from crates.io.
- `backend-lib`: `ZcashProtocol.IRONWOOD` pool enum, `JniAccountBalance.ironwood*`
  fields, `proposeOrchardToIronwoodMigration` JNI entry point.

### librustzcash pin

Not a git SHA pin — it resolves the **Ironwood-family crates from crates.io**
(`zcash_client_backend 0.24.0` / `zcash_client_sqlite 0.22.0`, i.e. the release train
that carries `zcash_pool_migration`). That is exactly the "newer librustzcash" the
task asked about; the SDK pins it directly, so the `zcash_pool_migration` NU6.3
Orchard→Ironwood machinery is present.

### Branch ID note (`d884b698`)

`d884b698` is the NU6.3 consensus branch id. The SDK's **Kotlin**
`ext/ConsensusBranchId.kt` enum is a *display-only* helper that still stops at
`CANOPY` (it carries a `TODO [#679]` — this is a known stale, non-source-of-truth
file). Branch id validation for sync/proving happens in Rust, not via that enum. So:
**do not** gate NU6.3 on the Kotlin enum; it will tell you the wrong thing. Verify the
effective branch id through `Synchronizer.validateConsensusBranch()` (returns
`ConsensusMatchType`) at runtime.

### Reference wallets — both have wired Ironwood

- **Zodl** (`zodl-inc/zodl-android`) — CHANGELOG: *"we added support for Zcash's
  Ironwood network upgrade (NU6.3)"* followed by *"Move to Ironwood, a guided migration
  that moves your Orchard funds into the new Ironwood shielded pool"*, plus a home
  banner for Orchard dust left after migration.
- **Secant** (`zcash/secant-android-wallet`) — identical CHANGELOG lines (Secant is the
  SDK's own reference wallet). Confirms the SDK API is production-exercised for
  Ironwood by two shipping wallets.

**Conclusion for §1:** no blocker, no "fallback to transparent-only because the SDK
can't do Ironwood." The fallback situation from the task brief does not apply.

---

## 2. Core SDK API surface (what we actually call)

There is **no separate `Initializer` class** anymore — it was folded into
`Synchronizer.new(...)`. The primary entry point is `Synchronizer`:

```kotlin
val synchronizer: CloseableSynchronizer = Synchronizer.new(
    alias = "starport",
    birthday = birthdayHeight,            // BlockHeight? — from chain, not guesswork
    context = applicationContext,
    lightWalletEndpoint = LightWalletEndpoint("na.zec.rocks", 443, isSecure = true),
    setup = AccountCreateSetup(accountName, keySource, FirstClassByteArray(seed)), // create
    // or AccountImportSetup for UFVK restore; null + WalletInitMode to reopen
    walletInitMode = WalletInitMode.RestoreWallet / NewWallet / ExistingWallet,
    zcashNetwork = ZcashNetwork.Mainnet,
    isTorEnabled = false,
    isExchangeRateEnabled = false,
)
synchronizer.start(context)
```

Key calls we need (all on `Synchronizer`):

| Need | API |
|---|---|
| Derive addresses | `getUnifiedAddress(account)`, `getSaplingAddress(account)`, `getTransparentAddress(account)` |
| Offline derivation | `DerivationTool.deriveUnifiedAddress(...)`, `deriveUnifiedSpendingKey(...)` |
| Balance | `walletBalances: StateFlow<Map<AccountUuid, AccountBalance>>` (has `sapling`, `orchard`, `ironwood`, `unshielded`) |
| History | `getTransactions(accountUuid): Flow<List<TransactionOverview>>` |
| **Shield (t→z)** | `proposeShielding(account, threshold, memo)` → `createProposedTransactions(proposal, usk)` |
| **Send (z→z)** | `proposeTransfer(account, recipient, amount, memo)` → `createProposedTransactions(proposal, usk)` |
| **Orchard→Ironwood** | `proposeOrchardToIronwoodMigration(account)` → `createProposedTransactions(proposal, usk)` |
| Proving / PCZT (hardware/Keystone path) | `createPcztFromProposal`, `addProofsToPczt`, `redactPcztForSigner`, `pcztRequiresSaplingProofs`, `createTransactionFromPczt` |
| Submit split from create | `broadcaster` (`create…` stores; `submit` sends to a chosen endpoint) |
| Validation / server | `validateAddress`, `validateConsensusBranch`, `validateServerEndpoint`, `getFastestServers` |
| Misc | `refreshUtxos`, `getTransactions`, `getTreeState`, `fullyScannedHeight`, `rewindToHeight` |

Sapling proving parameters must be bundled in-app assets (`SaplingParamTool`) — the
default path downloads them from a public mirror, so plan to ship them or pre-fetch.

### lightwalletd endpoint

Community default used by the SDK demo/reference apps: **`zec.rocks:443`** (TLS),
regional aliases `na.zec.rocks`, `sa.zec.rocks`, `eu.zec.rocks`, `ap.zec.rocks`
(all port 443); Ywallet's set uses port 9067. For Starport, choose a TLS endpoint
(443) and keep it user-overridable (`Synchronizer.getFastestServers(list)` can rank
candidates). No self-hosted lightwalletd is needed for the MVP.

---

## 3. Why the current approach cannot work (recap of the honest gap)

Our `www/zcash-engine/` is a **58 MB** webzjs WASM bundle (`webzjs_wallet_bg.wasm` +
`wasm-bindgen-rayon`). It needs a thread pool over **`SharedArrayBuffer`**, which
requires **cross-origin isolation**; Android System WebView does not implement it
(COOP/COEP headers arrive but `crossOriginIsolated` stays `false`; Chromium WontFix
crbug 40914606 / 404645676). `zcash-page.js` therefore refuses to start the engine.
This is a platform wall, not a bug we can patch — hence the move to a native Kotlin
engine via the official SDK. (See `ADAPTATIONS.md` §6 and `FOLLOW-UPS.md` item 7.)

Once the native SDK lands, the entire `www/zcash-engine/` tree (~58 MB of assets) can
be pruned; the shielded engine moves into `libs/*.so` behind the plugin.

---

## 4. Plugin architecture

### 4.1 Component map

```
 JS / HTML  (www/, WebView)                        NATIVE (Kotlin)
 ┌────────────────────────────┐     Capacitor      ┌───────────────────────────────────┐
 │ zcash screen UI (zcash-page)│◄─── bridge ───────►│ ZcashPlugin  (@CapacitorPlugin)   │
 │  - balances / history       │   PluginCall /     │   │                               │
 │  - send / shield / migrate  │   notifyListeners  │   ├─ Synchronizer (SDK)           │
 │  - mnemonic entry (display) │                    │   │    └─ librustzcash (JNI/.so)  │
 └────────────────────────────┘                    │   ├─ SecureVault (Keystore)       │
                                                     │   └─ WalletDb (SDK sqlite)        │
                                                     └───────────┬───────────────────────┘
                                                                 │ gRPC/TLS
                                                          lightwalletd (zec.rocks:443)
```

### 4.2 `ZcashPlugin` — methods (JSON in / JSON out)

All long ops run on a background dispatcher (never the WebView/UI thread); progress is
pushed to JS via `notifyListeners(event, data)`.

| Method | Params | Returns | Notes |
|---|---|---|---|
| `initialize` | `{ network, alias, birthday?, seed?, mode }` | `{ accountUuid, addresses }` | Builds `Synchronizer.new(...)`. `seed` is a mnemonic → converted to 64-byte seed **natively**; never persisted in JS. |
| `getAddresses` | `{ accountUuid }` | `{ unified, sapling, transparent }` | |
| `getBalance` | `{ accountUuid }` | `{ sapling, orchard, ironwood, unshielded, total }` | From `walletBalances`. |
| `startSync` / `stopSync` | — | `{ started }` | Sync also runs automatically post-init. |
| `getTransactions` | `{ accountUuid, limit }` | `[{ txid, height, value, pool, direction, memo? }]` | Paged; `poolCrossingValue` for migrations. |
| `shield` | `{ accountUuid, threshold }` | `{ txids }` | t→z; `proposeShielding` → `createProposedTransactions`. |
| `send` | `{ accountUuid, recipient, amountZatoshi, memo? }` | `{ txids }` | z→z (or to any addr); `proposeTransfer` → create. |
| `migrateOrchardToIronwood` | `{ accountUuid }` | `{ txids }` | NU6.3 turnstile; all-or-nothing. |
| `getSyncStatus` | — | `{ status, progress, networkHeight, fullyScannedHeight }` | Poll fallback for events. |
| `validateAddress` | `{ address }` | `{ type }` | `Synchronizer.validateAddress`. |

**Events → JS:** `sync:status`, `sync:progress`, `balance:changed`, `tx:changed`,
`sync:error`. The JS screen subscribes once; no polling loops.

### 4.3 Key storage

- The **mnemonic/seed and the UnifiedSpendingKey stay native**. JS receives only
  public addresses + balances. `send`/`shield`/`migrate` pass *intent*, not keys.
- Persist the seed (and any per-account metadata) through the **existing
  `SecureVault`** plugin store — `EncryptedSharedPreferences` wrapped by the
  Android-Keystore `MasterKey` (already the pattern for the EVM vault). Reuse; do not
  add a second secret store.
- **Open item to verify:** whether the SDK's own wallet SQLite DB (`WalletDb`) holds
  key material in the clear. If it does, wrap it (SQLCipher/`EncryptedFile`) or keep
  it inside app-private storage with `allowBackup=false` (already set). Confirm against
  `docs/` in the SDK before shipping — do not assume.
- Biometric gating: `send`/`shield`/`migrate` should require the existing
  biometric/password unlock before the plugin will sign.

### 4.4 What moves OUT of the WebView vs. what stays

**Must be native (cannot be in WebView):**
- Compact-block sync + trial decryption (Rust).
- All proof generation — Sapling, Orchard, **Ironwood** (heavy native crypto).
- Spending-key handling, transaction construction, signing, `createProposedTransactions`.
- The gRPC/lightwalletd transport and wallet DB.

**Stays in JS (UI only):**
- The Zcash screen, balances/history rendering, send/shield/migrate forms,
  confirmation sheet, QR/copy of addresses, mnemonic *display* during onboarding
  (entry happens in JS, but the raw seed is shipped to native immediately and dropped).
- Navigation, formatting, error copy.

---

## 5. Effort estimate (rough, engineer-days)

| Workstream | Est. |
|---|---|
| Build wiring: bump app `minSdk 24 → 27`, add dependency, verify `.so` packaging + ProGuard keep rules, fix `packagingOptions` | **2–3 d** |
| `ZcashPlugin` skeleton + bridge + events + SecureVault wiring | **3–4 d** |
| `initialize` + address derive + sync status/balances | **2–3 d** |
| Transparent send/receive path end-to-end | **2–3 d** |
| Sapling shield (t→z) + z→z send, sapling params bundling | **3–4 d** |
| Orchard receive/send | **2–3 d** |
| Ironwood enablement + Orchard→Ironwood migration UI + privacy warning | **3–5 d** |
| On-device proving/perf tuning, error surfaces, QA on emulator + real device | **4–6 d** |
| Docs / follow-ups / prune 58 MB WASM engine | **1–2 d** |

**Rough total: ~3–5 calendar weeks** for one engineer to a native-shielded,
Ironwood-capable Zcash path (assuming the UI shell already exists, which it does —
`zcash.html` is wired).

---

## 6. Risks

1. **Beta / un-audited SDK.** README states plainly: *"not audited by an external
   security auditor… code has not been subjected to thorough review by ECC."* For a
   self-custody wallet, mitigate with the internal security review + testnet soak
   before mainnet funds.
2. **`minSdk 24 → 27`.** The SDK requires `ANDROID_MIN_SDK_VERSION=27`. Our app is 24.
   This drops Android 7.x. Low population share, but it is a real compatibility change
   and touches `variables.gradle`.
3. **Native `.so` size / packaging.** The app currently ships **zero** native libs
   ("the large binaries are WASM inside assets/www"). The SDK adds per-ABI Rust
   `.so` — expect a meaningful APK/AAB size jump and a need to verify ABI splits +
   16 KB page-size alignment. Upside: we can delete the ~58 MB `zcash-engine/`.
4. **On-device proving time.** Sapling/Orchard/Ironwood proofs are multiple seconds to
   tens of seconds on low-end hardware, and the first run needs the Sapling parameter
   files (~50 MB). UX must show real progress and never block the WebView thread.
5. **Ironwood migration is not private.** `proposeOrchardToIronwoodMigration` emits a
   *single* transaction of exactly the account's Orchard balance — chain-visible. The
   confirmation UI must say so (the SDK docs are explicit about this).
6. **Version churn.** Released `3.0.0` vs. `master 3.0.2` (unreleased). Pin `3.0.0`;
   watch the changelog for the `2.7.x`/`3.0.x` patch line — the SDK's own notes mention
   a native-library duplication bug (#2056) fixed after `2.7.0`, so prefer `3.0.0` over
   `2.7.0`.
7. **Bridge lifecycle.** Sync is long-lived; the plugin must survive WebView reloads,
   app backgrounding (WorkManager/foreground service), and not leak the synchronizer.
   iOS is a separate effort — the SDK is Android-only.
8. **Stale Kotlin branch enum** (§1) — a trap for anyone validating NU6.3 in Kotlin.

---

## 7. Recommended phased rollout

Because Ironwood is *already in the published SDK*, we are not blocked — but phasing
still de-risks the WebView→native cutover.

- **Phase 0 — Build PoC (no UI).** Bump `minSdk` to 27, add the dependency, confirm the
  AAR + native libs link and package, register an empty `ZcashPlugin`, prove
  `Synchronizer.new` opens on testnet. Gate: app still builds/signs.
- **Phase 1 — Transparent.** Init + receive/send on a t-address, sync status + balance
  on the existing Zcash screen. Smallest surface that exercises sync, bridge, keystore.
  Ship on **testnet** first.
- **Phase 2 — Sapling.** Enable shielded receive, t→z `shield`, z→z `send`; bundle
  sapling params; prove proof-time UX on a real device.
- **Phase 3 — Orchard.** Add Orchard pool balances/receive/send (unified address
  already covers it).
- **Phase 4 — Ironwood (NU6.3).** Surface the Ironwood pool balance, enable
  `proposeOrchardToIronwoodMigration` behind an explicit "Move to Ironwood" flow with
  the privacy warning, then prune `www/zcash-engine/` and the webzjs shims.
- **Phase 5 — Hardening.** Internal audit, testnet soak, then a gated mainnet enable.

**Fallback (not needed, for the record):** if a future SDK regression removed Ironwood,
the fallback would be Phase 1–3 (transparent/Sapling/Orchard) now and Ironwood re-enabled
when a fixed SDK ships — but the current released `3.0.0` has no such gap.

---

## 8. Explicit non-goals of this pass

- No edits to `android/app/build.gradle`, `variables.gradle`, `settings.gradle`, or any
  manifests.
- No `ZcashPlugin` implementation, no dependency added, no `minSdk` change.
- No store submission, no push, no pruning of the 58 MB engine.
- iOS is out of scope (SDK is Android-only).
