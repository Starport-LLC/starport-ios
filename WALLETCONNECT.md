# WalletConnect v2 — wallet-side dApp connections (mobile)

The Chrome extension injected its provider into web pages (`content.js` +
`inpage.js`). On Android there is no page to inject into, so that path is
disabled. **WalletConnect v2 is the mobile equivalent**: a dApp shows a `wc:`
pairing URI, the user pastes it into Starport, approves the session, and every
`session_request` flows into the wallet's **existing signing path**.

> Status: implemented + verified on an Android 14 emulator (see
> [emulator-evidence/wc/RESULTS.json](./emulator-evidence/wc/RESULTS.json) and
> the screenshots in that folder). Disposable test wallet only.

---

## 1. SDK chosen

| | |
|---|---|
| Package | **`@walletconnect/sign-client`** v2 (wallet side), with `@walletconnect/utils` for `parseUri` / `getSdkError` |
| Why | The wallet is JS in a Capacitor WebView, so the JS WC stack is the natural fit — no native Kotlin SDK, no extra Gradle deps. `sign-client` is the lower-level transport/session layer (unlike `web3wallet`, which drags in modal/UI trees); the wallet owns its own UI here. |
| Bundle | `scripts/wc/walletconnect.js` → bundled by esbuild (IIFE, es2020) to `www/starport-mobile-walletconnect.js` (~840 KB) during `npm run prepare:www`. |

The module is exposed as `window.__StarportWalletConnect`.

---

## 2. How it reuses the wallet's real signer (no duplicated crypto)

Loading `background.js` (the wallet's MV3 service-worker bundle — already part of
the extension `dist/`, copied verbatim into `www/`) gives the WebView the
**same signer** the extension uses: `signGate()` → per-origin permission check →
`requestApproval()` → **the wallet's own native approval sheet** (decoded tx /
EIP-712 / message review) → `personalSign` / `signTypedDataV4` /
`sendEvmTransactionDetailed`. The `chrome.*` shim was extended to make that work
in a page:

| shim addition | what it does |
|---|---|
| **runtime message bus** (`window.__starportBus`) | `chrome.runtime.onMessage.addListener` registers on the bus; `chrome.runtime.sendMessage` dispatches to it and returns the `sendResponse` value. `background.js`'s listener is the only subscriber. |
| **fabricated `sender`** | Each document reports its own identity: the wallet page (`origin: chrome-extension://starport-mobile`, `url: …/popup.html`), the approval iframe (`url: …/approval.html?id=…`, `windowId`/`tabId` from query params), or a dApp request. `background.js`'s sender checks pass against these exactly as they would against a browser-supplied sender. |
| **`chrome.windows.create/remove/onRemoved`** | `background.js` opens `approval.html` in a `chrome.windows` popup. On mobile that becomes an **in-page iframe overlay**; its id/tab id are handed to the iframe so the approval is bound to its window, and removal fires `onRemoved` (so a closed sheet rejects the request). |
| **provider bridge** `chrome.__starport.sendProviderRequest` | Submits a `PROVIDER_REQUEST` with a content-script-style sender (`tab` + `origin`/`url` of the dApp). This is where the WalletConnect module maps CAIP-27 → the wallet's provider methods. |

The `wc:` sender is not a web page, so the shim fabricates the content-script
sender from the **WalletConnect session metadata** (`peer.metadata.url`) — the
relay-verified peer — rather than from a page. This is the mobile analogue of
`content.ts` setting `origin` from its own context.

---

## 3. Namespaces / methods declared (conservative + correct)

EVM only, for now. The approved namespace is exactly what the signer implements:

```
eip155: {
  chains:  ["eip155:1","eip155:8453","eip155:42161","eip155:137","eip155:10",
            "eip155:56","eip155:43114","eip155:324","eip155:59144","eip155:369"],
  methods: ["personal_sign","eth_signTypedData_v4","eth_sendTransaction",
            "eth_accounts","eth_requestAccounts","eth_chainId",
            "wallet_switchEthereumChain","wallet_addEthereumChain"],
  events:  ["accountsChanged","chainChanged"],
  accounts:["eip155:<chain>:<wallet EVM address>", …]   // the active account
}
```

**Deliberately omitted** (never advertised, because the signer doesn't implement
them): `eth_signTransaction`, `eth_sign`, `eth_signTypedData` (v1). Also omitted:
`solana:` and Cardano namespaces — the wallet *holds* those chains, but mapping
CAIP-2 Solana chains onto the wallet's solana/x1 networks is a follow-up; the
gateway **rejects** a proposal that *requires* a namespace the wallet doesn't
advertise rather than approving something it can't serve.

`eth_sendTransaction` signs **and broadcasts** (via the wallet's normal send
path, showing the fully decoded tx for review first).

---

## 4. What's wired into the UI

- A **“🔗 Connect dApp”** floating button injected into the wallet page (popup
  DOM is untouched; the button is added by `walletconnect.js`).
- Tapping it opens a full-screen **Connect dApp** sheet:
  - a paste-URI box + **Pair** button (the `wc:` URI);
  - if no project id is configured, a field to set it (stored as
    `starport_wc_project_id`, or baked via `STARPORT_WC_PROJECT_ID`);
  - the list of **active sessions** (dApp name/url, chains/accounts) each with a
    **Disconnect** control.
- A **connection-request sheet** for each incoming `session_proposal`: dApp
  name/url/description, **chains + methods + accounts**, with **Connect** /
  **Reject**.
- **Signing requests** do *not* need a bespoke sheet — they open the wallet's
  **own** approval sheet (same one the extension uses), showing the decoded
  payload (the raw message for `personal_sign`, the full EIP-712 struct, or the
  full decoded transaction for `eth_sendTransaction`).

---

## 5. Session lifecycle / security

- **Proposal → approve**: the origin grant is written only when the user taps
  *Connect*; a **reject revokes** any temporary grant, so a rejected dApp is not
  left connected. `approveSession` is called with the built namespaces.
- **Requests while locked** → refused (`4001`) with *no* approval sheet; the
  connection is retained. The background signer re-checks the session at sign
  time too, so an unlock race cannot sign.
- **Reject / sheet-closed / expiry** → `4001` to the dApp; `background.js`'s
  approval registry TTL (120 s) and `windows.onRemoved` reject stale sheets.
- **Disconnect** → `session_delete`/`session_expire` are handled; the wallet
  **revokes the origin grant** so later requests are refused even if a stale
  session lingers. `accountsChanged`/`chainChanged` are emitted by the signer.
- **Chain handling**: a request on `eip155:N` is routed through the wallet's
  `wallet_switchEthereumChain` (EIP-3326, with the user's confirmation) so the
  signer's active chain matches the session's chain before signing.

---

## 6. Verification

Two harnesses:

1. **`node test/wc-harness.mjs`** — the real `www/` in desktop Chromium (mock
   Android Preferences/SecureVault, network blocked). Proves the shim bus →
   `background.js` → approval sheet → signature path, plus namespaces and the
   proposal approve/reject UI. `personal_sign` signatures are verified by
   **ECDSA-recovering the wallet address** from the signature (not just a format
   check).
2. **`./run-wc-verify.sh`** — installs the APK on the Android 14 emulator,
   clears data, launches, and runs `test/wc-emulator-verify.mjs` over CDP.
   Screenshots land in `emulator-evidence/wc/`.

On-device results (`✅ ALL WC ON-DEVICE CHECKS PASSED`): bootstrap (shim,
provider bridge, signer on the bus, WC module, Connect button) · create wallet ·
Connect dApp sheet + paste-URI UI + `pair()` URI validation + SignClient init ·
connect approval sheet (screenshot) → address + grant · `personal_sign` sheet
(screenshot) → signature **recovers to the wallet address** · reject → `4001` ·
locked → `4001`, no sheet · namespaces conservative + rejections ·
**proposal approve/reject** (screenshots) · WC `session_request` approve→sign &
reject (screenshot) · disconnect revokes the grant.

Regression: `node test/smoke.mjs` (create/import/unlock/persist/migrate) still
passes, 0 non-network console errors.

---

## 7. Honest gaps (verified vs. not)

- **Live relay handshake is NOT exercised.** A real WalletConnect round-trip
  needs a Reown/WalletConnect **project id** (`cloud.reown.com`); none is
  provisioned here. `SignClient.init()` is proven to work on-device and the
  **entire request/response, approval, signing, rejection and disconnect logic**
  is driven through the WalletConnect module's own handlers (the same functions
  `client.on('session_request'→…)` calls), but the **relay transport itself**
  (URI scan → relay → proposal event) was not run end-to-end. `test/wc-test-dapp.mjs`
  is the dApp-side companion to run that once a project id is available:
  `WC_PROJECT_ID=… node test/wc-test-dapp.mjs`.
- **QR scanning is not implemented** — paste-URI only (as scoped). Adding it
  needs a camera plugin (`@capacitor/camera` / `@capacitor-mlkit/barcode-scanning`).
- **Namespaces are EVM-only.** Solana/Cardano/XRP dApp support is a follow-up.
- **`@walletconnect/sign-client` is bundled but the relay round-trip is
  untested on real hardware** — as above.
- The signing *crypto* and the *UI* are exercised on-device; the WC *transport*
  is not.
