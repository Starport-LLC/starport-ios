# ADAPTATIONS — chrome.* → Capacitor

The Starport wallet was written as a Chrome MV3 extension. The popup UI
(`popup.js`) talks to `chrome.*` directly: it reads/writes `chrome.storage`,
loads WASM via `chrome.runtime.getURL`, and uses `chrome.windows/tabs/alarms`.
Android has none of that. `scripts/shim.js` defines a compatible `window.chrome`
so **the same unmodified `popup.js` runs inside the Capacitor WebView.**

The shim is loaded as a classic `<script>` **before** `popup.js` in the generated
`index.html` (see `scripts/prepare-www.mjs`), so all `chrome.*` references —
including the module-top-level `chrome.storage.onChanged.addListener(...)` in
`popup.js` — resolve.

## 1. Storage shim (the important one)

Every `chrome.storage.*` call in the popup bundle is intercepted. There is no
code change in `popup.js`; the shim implements the API surface faithfully.

| chrome API | Mobile implementation |
|---|---|
| `chrome.storage.local.get/set/remove/clear/getBytesInUse` | In-memory `Map` (authoritative working set) **persisted to two native backends**, with a `localStorage` mirror as a fast, race-free cold-start cache. **Sensitive keys** (vault blob, account registry, passphrase, API keys — see `isSensitive()` in `shim.js`) go to the **`SecureVault`** plugin = Android-Keystore-backed `EncryptedSharedPreferences`; **everything else** goes to `@capacitor/preferences` (plain `SharedPreferences`). Promise-based, matching Chrome's shapes: `get(string\|array\|object\|null)`, `set` (undefined ⇒ delete), `remove`, change events. See [SECURITY-KEYSTORE.md](./SECURITY-KEYSTORE.md). |
| `chrome.storage.session.get/set/remove` | In-memory `Map` **only** — deliberately *not* persisted, matching the extension's contract ("memory-backed, cleared when the browser closes"). On device this means the unlocked session is cleared on app restart ⇒ **re-unlock required**, which is the correct wallet behaviour. |
| `chrome.storage.onChanged.addListener/removeListener` | Real fan-out: fires `(changes, areaName)` with `{oldValue,newValue}` per key. The lock-on-session-clear behaviour depends on this. |
| `chrome.storage.sync` | Aliased to `local` (unused by the wallet). |

Persistence detail: values are stored as JSON strings in both backends (both only
hold strings). The **in-memory Map keeps the live objects intact within a
session**; JSON round-trip only happens across restarts. Hydration awaits are
wired into every `get`/`set`, so the first UI read never races the stores becoming
available. If nothing was ever written to Preferences, the sync `localStorage`
cache bootstraps instantly. **Secrets are excluded from the `localStorage` mirror**
(it is a plain on-disk file too), and any pre-upgrade plaintext secret found in
Preferences or the old mirror is migrated into `SecureVault` and purged on first
hydrate.

## 2. Runtime / WASM loading

| chrome API | Mobile implementation |
|---|---|
| `chrome.runtime.getURL(path)` | Resolves `path` against the WebView origin (Capacitor serves `www/` at `https://localhost/`). `fetch(getURL('cardano_serialization_lib_bg.wasm'))` and `fetch(getURL('wallet-core.wasm'))` load from the bundled assets. |
| `chrome.runtime.getManifest()` | Returns the **real** `manifest.json`, injected at build time as `window.__STARPORT_MANIFEST__`. `popup.js` uses `.version` / `.version_name`. |
| `chrome.runtime.id` | `"starport-mobile"`. |
| `chrome.runtime.sendMessage` | Resolves `{ ok:false, error:"…milestone: background messaging unavailable…" }`. Honest failure (never a hang). Only the custom-EVM "switch network for connected sites" UI uses it. |
| `chrome.runtime.requestUpdateCheck` | `{ status:'no_update' }`. |
| `chrome.runtime.management.getSelf` | Self-describing stub. |
| `chrome.runtime.onMessage/onInstalled/onStartup/…` | Inert events. |

**WASM:** `wallet-core.wasm` (10.3 MB, Emscripten) is loaded by the bundled
loader relative to the script URL — it resolves to `https://localhost/wallet-core.wasm`
and instantiates (streaming, with ArrayBuffer fallback). `cardano_serialization_lib_bg.wasm`
(2.8 MB) is fetched via `chrome.runtime.getURL`. Both **work** — verified by
creating a wallet (address derivation across chains requires WalletCore).

## 3. Stubbed (extension-only, not applicable on mobile)

| chrome API | Behaviour | Impact |
|---|---|---|
| `chrome.tabs.create(url)` | **In-app route** (generic): a same-origin extension page would be opened by navigating this WebView (full-screen route); the in-memory session is handed across the navigation (window.name). An external URL is handed to the platform (system browser). The removed `zcash.html` route is refused. | No shipped screen uses it today; the shielded-Zcash screen was pruned from the mobile build. See §6. |
| `chrome.tabs.query/get/update/remove/sendMessage` | No-op stubs. | Not used by the wallet. |
| `chrome.windows.getCurrent/create/remove` | Stubs; `getCurrent` resolves `{id: undefined}` so the "Open in sidebar" button is left disabled. | Sidebar is an extension-surface concept. |
| `chrome.sidePanel.open` | No-op. | — |
| `chrome.action.setBadgeText/setBadgeBackgroundColor` | No-ops. | Toolbar badge is extension-only. |
| `chrome.alarms.create/clear/onAlarm` | Implemented with `setTimeout` (best-effort). Not load-bearing: session expiry is enforced by `expiresAt` in `storage.session`. | — |
| `chrome.permissions.request/contains` | Resolve `true`. | Host permissions are declared in the APK manifest, not requested at runtime. |
| `chrome.declarativeNetRequest.*` | No-op stubs. | Used by the extension to relax CSP for RPC calls; the WebView has no such restriction. |
| `chrome.management.getSelf` | Stub. | — |

## 4. dApp connectivity (Milestone 4)

- **Page injection** — `content.js` + `inpage.js` (the `window.starport`/EIP-1193
  provider injected into web pages) are still **not loaded** — on mobile there is
  no web-page context to inject into. Nothing in `popup.js` depends on them.
- **`background.js` is now loaded** (Milestone 4). It is the wallet's REAL signer
  (the MV3 service worker: dApp RPC, approvals, permission grants, signing) and
  runs inside the WebView against three additions to the shim:
  - **`window.__starportBus`** — a runtime message bus so `chrome.runtime.onMessage`
    (registered by `background.js`) receives `chrome.runtime.sendMessage` from the
    wallet page and the approval iframe, with an accurate fabricated `sender`
    (the shim derives it from each document's own location — never the message body).
  - **`chrome.windows` overlay** — `background.js` shows approval UI by opening
    `approval.html` in a `chrome.windows` popup; on mobile `create` mounts it in an
    in-page **iframe overlay** (same origin → reaches the shared bus), returns the
    window/tab ids the iframe needs to identify itself, and `remove`/`onRemoved`
    work as the extension expects.
  - **provider bridge** `chrome.__starport.sendProviderRequest` — lets the
    WalletConnect module submit a dApp request with a content-script-style sender
    (`tab` + the dApp `origin`/`url`).
  Nothing in `popup.js` was changed; the wallet page still does its own
  `chrome.storage` reads.
- **WalletConnect v2** — **implemented** (Milestone 4): the JS `@walletconnect/sign-client`
  wallet stack, bundled to `www/starport-mobile-walletconnect.js`. It maps CAIP-27
  requests onto the `PROVIDER_REQUEST` pipeline above, so all signing goes through
  the wallet's existing signGate → approval sheet → signer. Full detail:
  **[WALLETCONNECT.md](./WALLETCONNECT.md)**.

## 4b. Mobile security layer (Milestone 3)

`scripts/security.js` (built to `starport-mobile-security.js`, loaded after the shim
and before `popup.js`) adds the device security controls without touching
`popup.js`: biometric unlock, FLAG_SECURE (native, in `MainActivity`), idle +
background auto-lock, clipboard auto-clear, and a one-time root warning. It talks to
the native `SecureVault` plugin (`canAuthenticate`, `enrollBiometric`,
`biometricUnlock`, `clearClipboardAfter`, `getDeviceIntegrity`, plus
`appBackground`/`appForeground` listeners). The lock is applied by clearing
`chrome.storage.session['starport_session']` — the same signal the wallet already
uses for its own `#lock` button, so its own unlock screen returns. Full detail:
[SECURITY-MOBILE-CONTROLS.md](./SECURITY-MOBILE-CONTROLS.md).

> On-device note: the Android WebView **blocks the async Clipboard API**
> (`navigator.clipboard.writeText` → `NotAllowedError`); `security.js` falls back to
> `document.execCommand('copy')`, which both makes the wallet's copy buttons work and
> arms the clipboard auto-clear.

## 5. Files NOT needed at runtime but copied for fidelity

`background.js`, `content.js`, `inpage.js`, `approval.js` are copied into `www/`
because they are part of the extension `dist/`. `background.js` **is** loaded by
`index.html` (Milestone 4, the real signer). `content.js`/`inpage.js` are not
loaded and can be pruned. The shielded-Zcash surface (`zcash.html`, `zcash.css`,
`zcash-page.js`, `zcash-engine/`) is **pruned** — see §6.

## 6. Private Zcash — removed from the mobile build (back-pocketed)

**Product decision:** shielded Zcash is not shipped on mobile. The engine cannot
run in the Android system WebView anyway (see below), so it was pure dead weight
in every install.

The Chrome extension keeps its "Private Zcash" button + tab. On mobile:

- The **engine and screen are pruned** by `scripts/prepare-www.mjs`:
  `www/zcash-engine/` (~58 MB), `www/zcash.html`, `www/zcash.css` and
  `www/zcash-page.js` are removed after the extension `dist/` copy and are never
  assembled into the APK.
- The wallet still *renders* its two entry points ("Private Zcash" in **More
  tools**, and the **`s-zcash`** settings row). `scripts/shim.js` disables them at
  runtime as an honest **"Coming soon to mobile"** item — `disabled` +
  `aria-disabled`, `onclick` cleared, re-applied on every SPA render — so nothing
  dead-ends or crashes.
- `scripts/shim.js` → `chrome.tabs.create` **refuses the removed `zcash.html`
  route** (defense in depth); the generic in-app routing + `window.name` session
  handoff stay for any future same-origin route.
- Removed with the feature: `scripts/zcash-mobile.js` (→
  `starport-mobile-zcash.js`), the `MainActivity.onBackPressed` Zcash special
  case, the `CrossOriginIsolatedWebViewClient` (it only added COOP/COEP to
  `zcash*` responses), and `test/zcash-emulator-verify.mjs`.

### Why it cannot run on Android (unchanged finding)

The webzjs engine (52 MiB WASM, wasm-bindgen-rayon) needs a **shared-memory
thread pool**, i.e. `SharedArrayBuffer`, which requires a **cross-origin isolated**
document; `zcash-page.js` refuses to load the engine unless
`crossOriginIsolated === true`. **Android WebView does not implement
cross-origin isolation** — the COOP/COEP headers were on the response (verified on
device) yet `crossOriginIsolated` stayed `false` and `SharedArrayBuffer` was
`undefined`. Chromium closed the WebView SharedArrayBuffer request as WontFix
(single renderer per app): crbug 40914606 / 404645676. iOS `WKWebView` *does*
support cross-origin isolation (15.2+), as does a desktop browser.

Re-adding shielded Zcash to mobile should go through the **native SDK** path, not
the WASM engine — scoping/plan: [docs/ZCASH-ANDROID-SDK-PLAN.md](./docs/ZCASH-ANDROID-SDK-PLAN.md).
Prior (now-removed) on-device evidence: `emulator-evidence/zcash/`.
