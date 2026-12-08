/**
 * starport-mobile-walletconnect.js  (source)
 * ---------------------------------------------------------------------------
 * WalletConnect v2 WALLET-side support for the Starport Android shell.
 *
 * The extension's injected provider (content.js/inpage.js) is disabled for the
 * mobile build — there is no web page to inject into. WalletConnect v2 is the
 * mobile equivalent: a dApp shows a `wc:` pairing URI, the user pastes it here,
 * approves the session, and every session_request is routed into the wallet's
 * EXISTING signing path.
 *
 * Signing is NOT reimplemented here. Requests are forwarded to the wallet's
 * real signer (the MV3 `background.js` bundle, loaded into the WebView) through
 * the chrome shim's provider bridge — the exact `PROVIDER_REQUEST` pipeline that
 * runs signGate → permission check → the native approval sheet (decoded tx /
 * EIP-712 / message review) → signing. This module only:
 *   - holds the WalletConnect relay/session transport (SignClient),
 *   - builds + validates CAIP-25 namespaces against what the wallet can actually
 *     sign (conservative: never advertise a method the signer doesn't implement),
 *   - shows a wallet-owned "Connect dApp" UI (pair, sessions, pending requests,
 *     approve/reject) and
 *   - maps CAIP-2/27 requests to provider requests and back.
 *
 * Locked-wallet rule: any request arriving while the wallet is locked is refused
 * (and the session remains connected) — the user must unlock to sign. The
 * background signer re-checks the session at sign time regardless.
 */
import SignClient from "@walletconnect/sign-client";
import { getSdkError, parseUri } from "@walletconnect/utils";

const NS_EVM = "eip155";
const VERSION = "0.1.0";

// ---------------------------------------------------------------------------
// What the wallet can actually sign (keep in lock-step with background.ts).
// EVM only for now: Solana/Cardano namespaces are intentionally NOT advertised
// (the mapping of CAIP-2 solana chains to the wallet's solana/x1 networks is a
// follow-up) — advertising a namespace we can't correctly serve would be worse
// than omitting it.
// ---------------------------------------------------------------------------
const EVM_CHAINS = [1, 8453, 42161, 137, 10, 56, 43114, 324, 59144, 369];

// Methods the background EVM provider implements for dApps.
const EVM_METHODS = [
  "personal_sign",
  "eth_signTypedData_v4",
  "eth_sendTransaction",
  "eth_accounts",
  "eth_requestAccounts",
  "eth_chainId",
  "wallet_switchEthereumChain",
  "wallet_addEthereumChain",
];
const EVM_EVENTS = ["accountsChanged", "chainChanged"];

// ---------------------------------------------------------------------------
// small helpers
// ---------------------------------------------------------------------------
const log = (...a) => console.log("[starport-wc]", ...a);
const warn = (...a) => console.warn("[starport-wc]", ...a);

function storageLocal() { return chrome.storage.local; }
function storageSession() { return chrome.storage.session; }

async function isUnlocked() {
  try {
    const r = await storageSession().get("starport_session");
    const s = r && r.starport_session;
    return !!(s && (s.mnemonic || s.rawKey) && (!s.expiresAt || Date.now() < s.expiresAt));
  } catch { return false; }
}

async function getProjectId() {
  try {
    const r = await storageLocal().get("starport_wc_project_id");
    if (r && typeof r.starport_wc_project_id === "string" && r.starport_wc_project_id.trim())
      return r.starport_wc_project_id.trim();
  } catch {}
  return (globalThis.__STARPORT_WC_PROJECT_ID__ || "").trim() || null;
}

// ---------------------------------------------------------------------------
// provider bridge — the ONE place this module reaches the wallet's signer.
// The shim builds a content-script-style sender and dispatches on the shared
// chrome.runtime bus that background.js listens on.
// ---------------------------------------------------------------------------
function providerSend({ url, origin, tabId, chain, method, params }) {
  const shim = chrome.__starport;
  if (!shim || typeof shim.sendProviderRequest !== "function") {
    return Promise.resolve({ error: { code: -32603, message: "Wallet provider bridge unavailable." } });
  }
  return shim.sendProviderRequest({ url, origin, tabId, chain, method, params });
}

function dappOrigin(session) {
  const url = session?.peer?.metadata?.url;
  try { return new URL(url).origin; } catch { return url || "walletconnect://dapp"; }
}
function dappUrl(session) {
  return session?.peer?.metadata?.url || "https://walletconnect.invalid/";
}
function caipToChainId(caip) {
  const m = /^eip155:(\d+)$/.exec(caip || "");
  return m ? parseInt(m[1], 10) : null;
}

// A stable pseudo tab id per session topic (background uses it only as an
// ownership/emit key on mobile; there are no real tabs).
const tabIds = new Map();
let tabSeq = 100;
function tabIdFor(topic) {
  if (!tabIds.has(topic)) tabIds.set(topic, ++tabSeq);
  return tabIds.get(topic);
}

// ---------------------------------------------------------------------------
// the module
// ---------------------------------------------------------------------------
const WC = {
  version: VERSION,
  client: null,
  initError: null,
  _handlers: {},           // test/DI override for respond()
  _pendingRequests: [],    // for the UI

  async init(projectId) {
    if (this.client) return this.client;
    const pid = projectId || (await getProjectId());
    if (!pid) throw new Error("No WalletConnect projectId configured (set STARPORT_WC_PROJECT_ID or Settings).");
    const metadata = {
      name: "Starport",
      description: "Starport — multi-chain self-custody wallet",
      url: "https://starport.mobile",
      icons: ["https://starport.mobile/icons/icon48.png"],
    };
    const client = await SignClient.init({ projectId: pid, metadata });
    this.client = client;

    client.on("session_proposal", (e) => this._onProposal(e).catch((err) => warn("proposal handler", err)));
    client.on("session_request", (e) => this._onRequest(e).catch((err) => warn("request handler", err)));
    client.on("session_delete", (e) => this._onDelete(e));
    client.on("session_expire", (e) => this._onDelete(e));
    client.on("proposal_expire", (e) => this._onProposalExpire(e));
    log("initialised; existing sessions:", client.session.getAll().length);
    return client;
  },

  // ------------------------------------------------------------- pairing
  async pair(uri) {
    const trimmed = String(uri || "").trim();
    // Validate the URI shape BEFORE init/relay — an obviously bad URI is
    // rejected even before a projectId is configured.
    if (!/^wc:/.test(trimmed)) throw new Error("Not a WalletConnect URI (must start with wc:).");
    parseUri(trimmed);
    if (!this.client) await this.init();
    const res = await this.client.pair({ uri: trimmed });
    log("paired", res.topic);
    return res;
  },

  sessions() {
    return this.client ? this.client.session.getAll() : [];
  },

  async disconnect(topic) {
    if (!this.client) return;
    const s = this.client.session.get(topic);
    const origin = s ? dappOrigin(s) : null;
    try {
      await this.client.disconnect({ topic, reason: getSdkError("USER_DISCONNECTED") });
    } catch (e) { warn("disconnect", e?.message); }
    // revoke the wallet's per-origin grant so the signer refuses later requests
    if (origin) {
      try {
        const r = await storageLocal().get("starport_origin_grants");
        const grants = (r && r.starport_origin_grants) || {};
        if (grants[origin]) { delete grants[origin]; await storageLocal().set({ starport_origin_grants: grants }); }
      } catch {}
    }
  },

  // ------------------------------------------------------------- namespaces
  buildNamespaces(proposal, address) {
    const required = proposal?.requiredNamespaces || {};
    const optional = proposal?.optionalNamespaces || {};
    const evmReq = required[NS_EVM];
    const evmOpt = optional[NS_EVM];

    // A required namespace we cannot serve is a HARD reject — never approve a
    // session whose required chains/methods exceed what the signer implements.
    const reqChains = (evmReq?.chains || []).map(caipToChainId).filter((x) => x != null);
    const reqMethods = evmReq?.methods || [];
    if (evmReq) {
      const badChains = reqChains.filter((c) => !EVM_CHAINS.includes(c));
      const badMethods = reqMethods.filter((m) => !EVM_METHODS.includes(m));
      const badEvents = (evmReq?.events || []).filter((e) => !EVM_EVENTS.includes(e));
      if (badChains.length || badMethods.length || badEvents.length) {
        return { ok: false, reason:
          `The dApp requires unsupported ${NS_EVM} ` +
          [badChains.length ? `chains [${badChains.join(",")}]` : "",
           badMethods.length ? `methods [${badMethods.join(",")}]` : "",
           badEvents.length ? `events [${badEvents.join(",")}]` : ""].filter(Boolean).join(", ") };
      }
    }
    const otherRequired = Object.keys(required).filter((k) => k !== NS_EVM);
    if (otherRequired.length) {
      return { ok: false, reason: `The dApp requires namespaces this wallet does not yet serve: ${otherRequired.join(", ")}.` };
    }
    if (!evmReq && !evmOpt) return { ok: false, reason: "Proposal has no namespaces the wallet supports." };

    // chains we will approve = required ∪ (optional ∩ supported)
    const chainSet = new Set(reqChains);
    for (const c of (evmOpt?.chains || []).map(caipToChainId)) if (c != null && EVM_CHAINS.includes(c)) chainSet.add(c);
    if (chainSet.size === 0) return { ok: false, reason: "Proposal requests no supported EVM chains." };
    const chains = [...chainSet].sort((a, b) => a - b).map((c) => `${NS_EVM}:${c}`);
    const methods = [...new Set([...EVM_METHODS])];
    const accounts = chains.map((c) => `${c}:${address}`);

    return { ok: true, namespaces: {
      [NS_EVM]: { chains, methods, events: EVM_EVENTS, accounts },
    } };
  },

  describeProposal(e) {
    const p = e?.params?.proposer || {};
    const md = p.metadata || {};
    const required = e?.params?.requiredNamespaces || {};
    const optional = e?.params?.optionalNamespaces || {};
    const all = { ...(required[NS_EVM] ? { required: required[NS_EVM] } : {}), ...(optional[NS_EVM] ? { optional: optional[NS_EVM] } : {}) };
    return {
      id: e?.id,
      name: md.name || "(unnamed dApp)",
      url: md.url || "",
      icons: md.icons || [],
      description: md.description || "",
      requiredChains: (required[NS_EVM]?.chains) || [],
      requiredMethods: (required[NS_EVM]?.methods) || [],
      optionalChains: (optional[NS_EVM]?.chains) || [],
      otherNamespaces: Object.keys(required).filter((k) => k !== NS_EVM),
    };
  },

  // ------------------------------------------------------------- handlers
  async _onProposal(e) {
    const desc = this.describeProposal(e);
    // Resolve the signing account WITHOUT an extra wallet connect approval: we
    // grant the origin for evm (the proposal approval below IS the consent) and
    // then ask the signer for its address.
    if (!(await isUnlocked())) {
      await this._rejectProposal(e, `Wallet is locked — unlock Starport, then re-scan.`);
      return;
    }
    const origin = (() => { try { return new URL(desc.url).origin; } catch { return desc.url || "walletconnect://dapp"; } })();
    // The origin grant is what lets the signer reveal its address (eth_accounts)
    // and later sign. Grant it to READ the address for the sheet, but REVOKE it
    // if the user does not end up approving — a rejected proposal must not leave
    // an origin connected.
    await this._grant(origin, "evm");
    const acct = await providerSend({ url: desc.url, origin, tabId: tabIdFor("proposal:" + desc.id), chain: "evm", method: "eth_accounts", params: [] });
    const address = acct?.result?.[0];
    if (!address) { await this._revoke(origin); await this._rejectProposal(e, "Could not resolve the wallet's EVM account."); return; }
    const ns = this.buildNamespaces(e.params, address);
    if (!ns.ok) { await this._revoke(origin); await this._rejectProposal(e, ns.reason); return; }

    const decision = await this._ask(desc, ns.namespaces);
    if (!decision.approve) { await this._revoke(origin); await this._rejectProposal(e, "User rejected the connection."); return; }
    try {
      const { topic } = await this.client.approveSession({ id: e.id, namespaces: ns.namespaces });
      log("session approved", topic);
      return topic;
    } catch (err) {
      await this._revoke(origin);
      await this._rejectProposal(e, err?.message || "Could not approve the session.");
    }
  },

  async _rejectProposal(e, message) {
    try { await this.client.rejectSession({ id: e.id, reason: getSdkError("USER_REJECTED", message) }); }
    catch (err) { warn("rejectSession", err?.message); }
  },

  _onProposalExpire(e) { log("proposal expired", e?.id); },

  _onDelete(e) {
    log("session deleted/expired", e?.topic);
    try { if (this._uiRefresh) this._uiRefresh(); } catch {}
  },

  async _onRequest(e) {
    const { topic, params } = e;
    const id = e.id;
    const chainId = params?.chainId;               // CAIP-2, e.g. eip155:8453
    const method = params?.request?.method;
    const reqParams = params?.request?.params || [];
    const session = this.client.session.get(topic);
    if (!session) { await this._respondError(topic, id, 4900, "Unknown session."); return; }

    const origin = dappOrigin(session);
    const url = dappUrl(session);
    const tabId = tabIdFor(topic);

    // Locked wallet → refuse to sign (connection is retained).
    if (!(await isUnlocked())) {
      await this._respondError(topic, id, 4001, "Starport is locked. Unlock the app to approve this request.");
      return;
    }

    const cid = caipToChainId(chainId);
    if (cid == null) { await this._respondError(topic, id, 4902, `Unsupported chain: ${chainId}`); return; }
    if (!EVM_CHAINS.includes(cid)) { await this._respondError(topic, id, 4902, `Chain ${chainId} is outside the approved session.`); return; }

    try {
      // Make the wallet's ACTIVE EVM chain match the session request (the signer
      // signs on its active chain and asserts network consistency). EIP-3326
      // switch → wallet's own confirmation.
      const activeHex = (await providerSend({ url, origin, tabId, chain: "evm", method: "eth_chainId", params: [] }))?.result;
      if (activeHex && parseInt(activeHex, 16) !== cid) {
        const sw = await providerSend({ url, origin, tabId, chain: "evm", method: "wallet_switchEthereumChain", params: [{ chainId: "0x" + cid.toString(16) }] });
        if (sw?.error) { await this._respondError(topic, id, sw.error.code ?? -32603, sw.error.message || "Network switch rejected."); return; }
      }

      const res = await providerSend({ url, origin, tabId, chain: "evm", method, params: reqParams });
      if (res && res.error) {
        await this._respondError(topic, id, res.error.code ?? -32603, res.error.message || "The wallet rejected the request.");
        return;
      }
      await this._respondResult(topic, id, res ? res.result : null);
    } catch (err) {
      await this._respondError(topic, id, -32603, err?.message || "Wallet error.");
    }
  },

  // Deliver to the dApp. `_respond` is overridable for the offline harness.
  async _respondResult(topic, id, result) {
    if (this._handlers.respond) return this._handlers.respond({ topic, response: { id, jsonrpc: "2.0", result } });
    return this.client.respond({ topic, response: { id, jsonrpc: "2.0", result } });
  },
  async _respondError(topic, id, code, message) {
    const response = { id, jsonrpc: "2.0", error: { code, message } };
    if (this._handlers.respond) return this._handlers.respond({ topic, response });
    return this.client.respond({ topic, response });
  },

  async _grant(origin, chain) {
    const KEY = "starport_origin_grants";
    const r = await storageLocal().get(KEY);
    const all = (r && r[KEY]) || {};
    const g = all[origin] || { origin, evm: false, solana: false, cardano: false, xrp: false, grantedAt: Date.now() };
    g[chain] = true;
    all[origin] = g;
    await storageLocal().set({ [KEY]: all });
  },

  async _revoke(origin) {
    const KEY = "starport_origin_grants";
    const r = await storageLocal().get(KEY);
    const all = (r && r[KEY]) || {};
    if (all[origin]) { delete all[origin]; await storageLocal().set({ [KEY]: all }); }
  },

  // UI hooks (overridden by the DOM layer). Default: auto-approve in harness.
  _ask: async () => ({ approve: false }),
};

// ---------------------------------------------------------------------------
// DOM UI — "Connect dApp" entry + overlay sheet
// ---------------------------------------------------------------------------
function mountUI() {
  const style = document.createElement("style");
  style.textContent = `
  /* It sat over the wallet's own content and read as a permanent advert.
     Compact, translucent, and it fades when the keyboard or a sheet is open. */
  /* Moved off the bottom edge: it was crowding the app's own menu bar.
     It now sits just under the header, right-aligned, out of the thumb path. */
  #starport-wc-fab{position:fixed;right:10px;top:calc(54px + env(safe-area-inset-top));z-index:2147483000;
    background:rgba(61,90,254,.88);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:999px;
    padding:8px 12px;font:600 11.5px system-ui;letter-spacing:.02em;opacity:.72;
    box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;transition:opacity .2s}
  #starport-wc-fab:active{opacity:1;transform:scale(.97)}
  #starport-wc-sheet{position:fixed;inset:0;z-index:2147483001;background:#0B1026;color:#E8EAF6;
    display:flex;flex-direction:column;overflow:auto;padding:calc(14px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom))}
  #starport-wc-sheet h2{font:700 18px system-ui;margin:0 0 4px}
  #starport-wc-sheet .sub{font-size:11px;color:#8C9EFF;margin-bottom:12px}
  #starport-wc-sheet button{font:600 13px system-ui;border:none;border-radius:8px;padding:11px;cursor:pointer}
  #starport-wc-sheet .primary{background:#3D5AFE;color:#fff}
  #starport-wc-sheet .ghost{background:#141B3C;color:#E8EAF6;border:1px solid #2A3160}
  #starport-wc-sheet .danger{background:#33202a;color:#FF8A80;border:1px solid #5a2630}
  #starport-wc-sheet textarea{width:100%;box-sizing:border-box;background:#141B3C;color:inherit;border:1px solid #2A3160;border-radius:8px;padding:10px;font:12px ui-monospace,monospace;min-height:70px}
  #starport-wc-sheet .card{background:#141B3C;border:1px solid #2A3160;border-radius:10px;padding:10px;margin:8px 0}
  #starport-wc-sheet .row{display:flex;gap:8px;margin-top:8px}
  #starport-wc-sheet .row>*{flex:1}
  #starport-wc-sheet .meta{font-size:11px;color:#8C9EFF;word-break:break-all}
  #starport-wc-sheet .err{color:#FFAB91;font-size:12px;margin-top:8px;word-break:break-word}
  #starport-wc-sheet .ok{color:#A5D6A7;font-size:12px;margin-top:8px}
  .swc-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#66BB6A;margin-right:6px}`;
  document.head.appendChild(style);

  const fab = document.createElement("button");
  // Hidden until the in-app browser ships: as-is it only opens a
  // "paste a WalletConnect URI" sheet, and it floats over the wallet UI.
  if (window.__STARPORT_WC_FAB !== true) return;
  fab.id = "starport-wc-fab";
  fab.textContent = "🔗 Connect";
  fab.onclick = () => openSheet();
  document.body.appendChild(fab);
  // popup re-renders #root, not body — but guard against a body wipe anyway.
  new MutationObserver(() => {
    if (!document.getElementById("starport-wc-fab")) document.body.appendChild(fab);
  }).observe(document.body, { childList: true });

  WC._uiRefresh = renderSheet;
}

let sheetEl = null;
function openSheet() {
  if (!sheetEl) { sheetEl = document.createElement("div"); sheetEl.id = "starport-wc-sheet"; document.body.appendChild(sheetEl); }
  sheetEl.style.display = "flex";
  renderSheet();
}
function closeSheet() { if (!sheetEl) sheetEl = document.getElementById("starport-wc-sheet"); if (sheetEl) sheetEl.style.display = "none"; }
WC.openUI = openSheet;
WC.closeUI = closeSheet;

function renderSheet() {
  if (!sheetEl || sheetEl.style.display === "none") return;
  if (!WC.client) {
    sheetEl.innerHTML = `
      <h2>Connect dApp</h2><div class="sub">WalletConnect v2</div>
      <div class="card">
        <div class="meta">WalletConnect needs a project ID (from cloud.reown.com). Set <code>starport_wc_project_id</code> in storage or build with <code>STARPORT_WC_PROJECT_ID</code>.</div>
        <div class="row"><input id="swc-pid" placeholder="projectId" style="flex:1;background:#0B1026;color:inherit;border:1px solid #2A3160;border-radius:8px;padding:10px"></div>
        <div class="row"><button class="primary" id="swc-save-pid">Save & initialize</button></div>
        <div id="swc-init-msg"></div>
      </div>
      <div class="row"><button class="ghost" id="swc-close">Close</button></div>`;
    sheetEl.querySelector("#swc-close").onclick = closeSheet;
    sheetEl.querySelector("#swc-save-pid").onclick = async () => {
      const pid = sheetEl.querySelector("#swc-pid").value.trim();
      if (!pid) return;
      await storageLocal().set({ starport_wc_project_id: pid });
      try { await WC.init(pid); renderSheet(); }
      catch (e) { sheetEl.querySelector("#swc-init-msg").innerHTML = `<div class="err">${e.message}</div>`; }
    };
    return;
  }

  const sessions = WC.sessions();
  const rows = sessions.map((s) => {
    const md = s.peer?.metadata || {};
    return `<div class="card">
      <div><span class="swc-dot"></span><b>${escapeHtml(md.name || "dApp")}</b></div>
      <div class="meta">${escapeHtml(md.url || "")}</div>
      <div class="meta">${escapeHtml(Object.keys(s.namespaces || {}).map((k)=>`${k}: ${(s.namespaces[k].accounts||[]).join(", ")}`).join(" | ").slice(0,300))}</div>
      <div class="row"><button class="danger" data-topic="${escapeAttr(s.topic)}">Disconnect</button></div>
    </div>`;
  }).join("") || `<div class="card"><div class="meta">No active sessions.</div></div>`;

  sheetEl.innerHTML = `
    <h2>Connect dApp</h2><div class="sub">Paste a WalletConnect URI from the dApp (QR scanning is a follow-up).</div>
    <div class="card">
      <textarea id="swc-uri" placeholder="wc:...@2?relay-protocol=irn&symKey=..."></textarea>
      <div class="row"><button class="primary" id="swc-pair">Pair</button><button class="ghost" id="swc-close">Close</button></div>
      <div id="swc-msg"></div>
    </div>
    <div class="sub" style="margin-top:10px">Active sessions</div>
    ${rows}`;
  sheetEl.querySelector("#swc-close").onclick = closeSheet;
  sheetEl.querySelector("#swc-pair").onclick = async () => {
    const uri = sheetEl.querySelector("#swc-uri").value;
    const msg = sheetEl.querySelector("#swc-msg");
    try { await WC.pair(uri); msg.innerHTML = `<div class="ok">Paired. Waiting for the session proposal…</div>`; }
    catch (e) { msg.innerHTML = `<div class="err">${escapeHtml(e.message || String(e))}</div>`; }
  };
  sheetEl.querySelectorAll("[data-topic]").forEach((b) => {
    b.onclick = async () => { await WC.disconnect(b.getAttribute("data-topic")); renderSheet(); };
  });
}

function escapeHtml(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function escapeAttr(s) { return escapeHtml(s); }

// ---------------------------------------------------------------------------
// session proposal / request approval SHEET (wallet-owned)
// ---------------------------------------------------------------------------
function decisionSheet(desc, namespaces) {
  return new Promise((resolve) => {
    const el = document.createElement("div");
    el.id = "starport-wc-decision";
    el.style.cssText = "position:fixed;inset:0;z-index:2147483002;background:#0B1026;color:#E8EAF6;display:flex;flex-direction:column;overflow:auto;padding:calc(14px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom))";
    const methods = (namespaces.eip155?.methods || []).join(", ");
    const chains = (namespaces.eip155?.chains || []).join(", ");
    el.innerHTML = `
      <div style="font:11px system-ui;letter-spacing:1.5px;color:#65def5;text-transform:uppercase">Connection request</div>
      <h2 style="font:700 18px system-ui;margin:6px 0">${escapeHtml(desc.name)}</h2>
      <div class="meta" style="font-size:11px;color:#8C9EFF;word-break:break-all">${escapeHtml(desc.url)}</div>
      <div style="background:#141B3C;border:1px solid #2A3160;border-radius:10px;padding:10px;margin:12px 0">
        <div style="font-size:11px;color:#8C9EFF">CHAINS</div><div style="font-size:13px;word-break:break-all">${escapeHtml(chains)}</div>
        <div style="font-size:11px;color:#8C9EFF;margin-top:8px">METHODS</div><div style="font-size:13px;word-break:break-word">${escapeHtml(methods)}</div>
        <div style="font-size:11px;color:#8C9EFF;margin-top:8px">ACCOUNTS</div><div style="font-size:12px;word-break:break-all">${escapeHtml((namespaces.eip155?.accounts || []).join("\n"))}</div>
      </div>
      <div style="font-size:11px;color:#FFB74D;margin-bottom:10px">Connecting lets this dApp see your address on the listed chains and request signatures. You approve each signature separately.</div>
      <div style="display:flex;gap:8px;margin-top:auto">
        <button id="swc-dec-reject" style="flex:1;padding:14px;border-radius:10px;border:1px solid #385464;background:#142433;color:#E8F2F8;font-weight:700">Reject</button>
        <button id="swc-dec-approve" style="flex:1;padding:14px;border-radius:10px;border:none;background:#53D6ED;color:#06151C;font-weight:700">Connect</button>
      </div>`;
    document.body.appendChild(el);
    const done = (approve) => { try { el.remove(); } catch {} resolve({ approve }); };
    el.querySelector("#swc-dec-approve").onclick = () => done(true);
    el.querySelector("#swc-dec-reject").onclick = () => done(false);
  });
}
WC._ask = (desc, namespaces) => decisionSheet(desc, namespaces);

// ---------------------------------------------------------------------------
// the "pending request" note: session_request approvals are shown by the
// wallet's OWN native approval sheet (background.js), which renders the decoded
// message / tx / EIP-712 payload. Nothing extra is needed here.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// test / diagnostic surface (used by the emulator harness)
// ---------------------------------------------------------------------------
globalThis.__StarportWalletConnect = WC;

// opts is only used by the harness to disable auto-init/UI on headless loads.
function boot() {
  try { mountUI(); } catch (e) { warn("UI mount failed", e); }
  // Eagerly init if a project id is already configured (best-effort).
  getProjectId().then((pid) => { if (pid) WC.init(pid).catch((e) => { WC.initError = e.message; }); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();

export default WC;
