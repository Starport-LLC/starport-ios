/* dapp-browser.js — wallet side of the Starport in-app dApp browser (0.3.0).
 *
 * The browser is a set of native WebView tabs laid over the wallet. This file
 * runs in the WALLET WebView (index.html) and does four jobs:
 *
 *   1. Builds the script the native side injects into every site at document
 *      start: a small relay (below) + the wallet's own inpage.js provider, the
 *      same provider the Chrome extension injects (EVM, Solana, X1, XRP,
 *      Cardano, EIP-6963, Wallet Standard).
 *   2. Routes each site request into background.js through
 *      chrome.__starport.sendProviderRequest — the same path WalletConnect uses,
 *      so the existing permission, approval and signing pipeline decides
 *      everything. Nothing here holds, derives or touches a key.
 *   3. Hides the browser while the wallet's approval sheet is open and brings
 *      it back afterwards, so approvals are the wallet's own audited UI.
 *   4. Mounts the "Browser" button, the launcher sheet, and the row of
 *      open-tab chips that takes the user back to any tab in one tap.
 *
 * Trust: the `origin` attached to a request comes from the native layer
 * (WebView main-frame origin), never from the page. Only the tab on screen can
 * reach the wallet; the native side holds background tabs' requests.
 */
(function () {
  'use strict';

  if (globalThis.__StarportBrowser) return;
  try { if (globalThis.top && globalThis.top !== globalThis) return; } catch (e) { return; }

  var TAB_BASE = 7000;                     // background.js tab id = TAB_BASE + native tab id
  var PORT_NAME = 'starport-provider';     // must match background.js
  var RECENTS_KEY = 'starport_browser_recents';
  var MAX_RECENTS = 8;
  var CHAINS = ['evm', 'solana', 'cardano', 'xrp'];
  // Shortcuts shown in the launcher. Hosts only — every entry opens https://.
  var SHORTCUTS = [
    { name: 'xDEX', host: 'app.xdex.xyz', note: 'X1' },
    { name: 'SCR1B', host: 'scr1b.xyz', note: 'X1' },
    { name: 'Uniswap', host: 'app.uniswap.org', note: 'EVM' },
    { name: 'Jupiter', host: 'jup.ag', note: 'Solana' },
    { name: 'Raydium', host: 'raydium.io', note: 'Solana' },
    { name: 'Aerodrome', host: 'aerodrome.finance', note: 'Base' },
    { name: 'OpenSea', host: 'opensea.io', note: 'NFTs' },
    { name: 'Magic Eden', host: 'magiceden.io', note: 'NFTs' }
  ];

  // tabs: [{ id, url, origin }] exactly as the native side reports them.
  var state = { open: false, visible: false, activeId: 0, tabs: [], hiddenForApproval: false };

  function plugin() {
    try {
      return (globalThis.Capacitor && globalThis.Capacitor.Plugins && globalThis.Capacitor.Plugins.DappBrowser) || null;
    } catch (e) { return null; }
  }

  // ------------------------------------------------------------ page relay
  // Runs INSIDE each site (serialised with toString — keep it self-contained,
  // ES5, no closures over this file). It is the mobile stand-in for the
  // extension's content script: inpage.js <-> window.postMessage <-> native.
  function relay() {
    if (window.__starportRelay) return;
    try { if (window.top !== window) return; } catch (e) { return; }   // main frame only
    if (location.protocol !== 'https:') return;
    var native = window.StarportNative;                                 // addWebMessageListener object
    if (!native || typeof native.postMessage !== 'function') return;
    try { Object.defineProperty(window, '__starportRelay', { value: true }); } catch (e) { return; }
    var origin = location.origin;

    native.onmessage = function (ev) {
      var m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m || typeof m !== 'object') return;
      m.target = 'starport-inpage';
      window.postMessage(m, origin);
    };

    window.addEventListener('message', function (ev) {
      if (ev.source !== window) return;
      var d = ev.data;
      if (!d || d.target !== 'starport-content' || typeof d.id !== 'string') return;
      var out;
      try {
        out = JSON.stringify({ id: d.id, chain: d.chain, method: d.method, params: d.params });
      } catch (e) {
        window.postMessage({ target: 'starport-inpage', id: d.id,
          error: { code: -32602, message: 'This request could not be sent to the wallet.' } }, origin);
        return;
      }
      native.postMessage(out);
    });

    native.postMessage('starport:hello');
  }

  var scriptPromise = null;
  function providerScript() {
    if (!scriptPromise) {
      scriptPromise = fetch(chrome.runtime.getURL('inpage.js'))
        .then(function (r) { if (!r.ok) throw new Error('inpage.js missing from the app bundle'); return r.text(); })
        .then(function (src) {
          // The provider is only installed where the relay is live (top frame,
          // https, bridge present) — never in sub-frames.
          return '(' + relay.toString() + ')();\n' +
                 ';(function(){ if (!window.__starportRelay) return;\n' + src + '\n})();';
        })
        .catch(function (e) { scriptPromise = null; throw e; });
    }
    return scriptPromise;
  }

  // ------------------------------------------------------------------ urls
  function normalizeUrl(input) {
    var s = String(input == null ? '' : input).trim();
    if (!s) throw new Error('Enter a site address.');
    if (/\s/.test(s)) throw new Error('That is not a site address.');
    if (/^http:\/\//i.test(s)) s = 'https://' + s.slice(7);
    else if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
    var u;
    try { u = new URL(s); } catch (e) { throw new Error('That is not a site address.'); }
    if (u.protocol !== 'https:') throw new Error('Only https:// sites can be opened.');
    if (u.username || u.password) throw new Error('Addresses with a user name in them are blocked.');
    if (!u.hostname || u.hostname.indexOf('.') < 0) throw new Error('That is not a site address.');
    return u.href;
  }
  function hostOf(url) { try { return new URL(url).host; } catch (e) { return ''; } }

  // ----------------------------------------------------------- wallet state
  // background.js is the authority on whether the wallet is locked; when it
  // refuses for that reason, say so where the user is looking (the browser).
  var lastLockedNotice = 0;
  function noticeIfLocked(resp) {
    var err = resp && resp.error;
    if (!err || !/\b(locked|unlock)\b/i.test(String(err.message || ''))) return;
    if (Date.now() - lastLockedNotice < 4000) return;
    lastLockedNotice = Date.now();
    toast('Starport is locked. Tap Wallet, unlock, then try again on the site.');
  }
  function toast(text) {
    var p = plugin();
    if (p && p.toast) { try { p.toast({ text: String(text) }); } catch (e) {} }
  }

  // ------------------------------------------------------- provider events
  // background.js pushes accountsChanged / chainChanged over a runtime Port
  // that content scripts open. The mobile shim has no Ports, so hand
  // background a minimal one for the browser tab and forward what it posts.
  function evt() {
    var fns = [];
    return {
      addListener: function (fn) { if (fn && fns.indexOf(fn) < 0) fns.push(fn); },
      removeListener: function (fn) { var i = fns.indexOf(fn); if (i >= 0) fns.splice(i, 1); },
      hasListener: function (fn) { return fns.indexOf(fn) >= 0; },
      fire: function (a) { fns.slice().forEach(function (fn) { try { fn(a); } catch (e) { console.error('[starport-browser] port listener', e); } }); }
    };
  }
  var ports = {};                          // native tab id -> { port, origin }
  function makePort(tabId) {
    var onConnect = chrome.runtime && chrome.runtime.onConnect;
    if (!onConnect || typeof onConnect._fire !== 'function') return null;
    var entry = { port: null, origin: '' };
    entry.port = {
      name: PORT_NAME,
      sender: { id: chrome.runtime.id, tab: { id: TAB_BASE + tabId, windowId: 1 }, frameId: 0 },
      onMessage: evt(),
      onDisconnect: evt(),
      postMessage: function (m) {
        if (!m || m.type !== 'PROVIDER_EVENT' || !entry.origin || ports[tabId] !== entry) return;
        var payload;
        try { payload = JSON.stringify({ chain: m.chain, event: m.event, data: m.data }); } catch (e) { return; }
        var pl = plugin();
        if (pl && pl.emit) { try { pl.emit({ tabId: tabId, origin: entry.origin, payload: payload }); } catch (e) {} }
      },
      disconnect: function () {}
    };
    ports[tabId] = entry;
    onConnect._fire(entry.port);
    return entry;
  }
  // Keep one Port per open tab, registered to that tab's current origin.
  function syncPorts() {
    var seen = {};
    state.tabs.forEach(function (t) {
      seen[t.id] = true;
      if (!t.origin) return;
      var entry = ports[t.id] || makePort(t.id);
      if (!entry || entry.origin === t.origin) return;
      entry.origin = t.origin;
      entry.port.onMessage.fire({ type: 'register', origin: t.origin });
      rememberRecent(t.origin);
    });
    Object.keys(ports).forEach(function (id) {
      if (seen[id]) return;
      var entry = ports[id];
      delete ports[id];
      entry.port.onDisconnect.fire(entry.port);
    });
  }

  // --------------------------------------------------------------- requests
  function rpcError(code, message) { var e = new Error(message); e.code = code; return e; }

  async function onRpc(e) {
    var rid = String((e && e.rid) || '');
    var id = null;
    var out;
    try {
      var origin = String((e && e.origin) || '');
      var tabId = Number(e && e.tabId);
      if (!(tabId > 0) || tabId !== Math.floor(tabId)) throw rpcError(4100, 'unauthorized');
      var req = JSON.parse(String(e.payload));
      if (req && typeof req.id === 'string' && req.id.length <= 64) id = req.id;
      if (id === null) throw rpcError(-32600, 'Invalid wallet request.');
      if (!/^https:\/\/[^/]+$/.test(origin)) throw rpcError(4100, 'unauthorized');
      if (CHAINS.indexOf(req.chain) < 0 || typeof req.method !== 'string' || !req.method || req.method.length > 128) {
        throw rpcError(-32602, 'Invalid wallet request.');
      }
      var send = chrome.__starport && chrome.__starport.sendProviderRequest;
      if (typeof send !== 'function') throw rpcError(-32603, 'The wallet bridge is unavailable.');
      var resp = await send({
        url: String((e && e.url) || '') || origin + '/',
        origin: origin,
        tabId: TAB_BASE + tabId,
        chain: req.chain,
        method: req.method,
        params: req.params
      });
      out = (resp && typeof resp === 'object') ? resp
        : { error: { code: -32603, message: 'The wallet did not answer this request.' } };
      noticeIfLocked(out);
    } catch (err) {
      out = { error: { code: typeof err.code === 'number' ? err.code : -32603, message: String((err && err.message) || err) } };
    }
    var payload = '{}';
    if (id !== null) {
      try {
        payload = JSON.stringify(out.error ? { id: id, error: out.error } : { id: id, result: out.result });
      } catch (e2) {
        payload = JSON.stringify({ id: id, error: { code: -32603, message: 'The wallet response could not be delivered.' } });
      }
    }
    // Always answer natively, even with '{}', so the pending slot is released.
    var p = plugin();
    if (p && rid) { try { await p.respond({ rid: rid, payload: payload }); } catch (e3) {} }
  }

  function onState(e) {
    var tabs = [];
    (Array.isArray(e && e.tabs) ? e.tabs : []).forEach(function (t) {
      var id = Number(t && t.id);
      if (id > 0) tabs.push({ id: id, url: String(t.url || ''), origin: String(t.origin || '') });
    });
    state.tabs = tabs;
    state.open = !!(e && e.open) && tabs.length > 0;
    state.visible = state.open && !!e.visible;
    state.activeId = state.open ? Number(e.activeId) || 0 : 0;
    if (state.visible || !state.open) state.hiddenForApproval = false;
    syncPorts();
    refreshUi();
  }
  function activeTab() {
    for (var i = 0; i < state.tabs.length; i++) if (state.tabs[i].id === state.activeId) return state.tabs[i];
    return state.tabs[0] || null;
  }
  function tabLabel(t) { return hostOf(t.url || t.origin) || 'New tab'; }

  // ------------------------------------------------- approval sheet handoff
  // background.js opens approval.html through chrome.windows.create, which the
  // shim mounts as an overlay in THIS WebView — underneath the native browser.
  // Step the browser aside while an approval is up, then restore it.
  function hookApprovalWindows() {
    var w = globalThis.chrome && chrome.windows;
    if (!w || typeof w.create !== 'function' || w.__starportBrowserHooked) return;
    w.__starportBrowserHooked = true;
    var create = w.create;
    w.create = function () {
      if (state.open && state.visible) {
        state.hiddenForApproval = true;
        var p = plugin();
        if (p) { try { p.hide(); } catch (e) {} }
      }
      return create.apply(this, arguments);
    };
    if (w.onRemoved && w.onRemoved.addListener) {
      w.onRemoved.addListener(function () {
        if (!state.hiddenForApproval) return;
        Promise.resolve(w.getAll ? w.getAll() : []).then(function (all) {
          if (all && all.length) return;          // another approval is still up
          if (!state.hiddenForApproval || !state.open) return;
          state.hiddenForApproval = false;
          var p = plugin();
          if (p) { try { p.show(); } catch (e) {} }
        });
      });
    }
  }

  // ------------------------------------------------------------- public api
  // Opens the site in a new tab and shows the browser.
  async function open(input) {
    var url = normalizeUrl(input);
    var p = plugin();
    if (!p) throw new Error('The browser is only available in the Starport Android app.');
    var script = await providerScript();
    var res = await p.open({ url: url, script: script });
    var typed = sheet && sheet.querySelector('#sbr-url');
    if (typed) typed.value = '';
    closeSheet();
    if (res && res.bridge === false) {
      toast('Update "Android System WebView" in the Play Store to connect Starport to sites.');
    }
    return res;
  }
  // Back to an open tab (the active one when no id is given).
  async function resume(tabId) {
    var p = plugin();
    if (!p || !state.open) return;
    closeSheet();
    if (tabId) await p.selectTab({ tabId: tabId });
    else await p.show();
  }
  async function closeTab(tabId) {
    var p = plugin();
    if (p && tabId) { try { await p.closeTab({ tabId: tabId }); } catch (e) {} }
  }
  async function close() {
    var p = plugin();
    if (p) { try { await p.close(); } catch (e) {} }
    onState({ open: false, visible: false, tabs: [] });
  }

  // ---------------------------------------------------------------- recents
  async function getRecents() {
    try {
      var r = await chrome.storage.local.get(RECENTS_KEY);
      var list = r && r[RECENTS_KEY];
      return Array.isArray(list) ? list.filter(function (x) { return typeof x === 'string' && /^https:\/\/[^/]+$/.test(x); }) : [];
    } catch (e) { return []; }
  }
  async function rememberRecent(origin) {
    try {
      var list = (await getRecents()).filter(function (x) { return x !== origin; });
      list.unshift(origin);
      var o = {}; o[RECENTS_KEY] = list.slice(0, MAX_RECENTS);
      await chrome.storage.local.set(o);
    } catch (e) {}
  }
  async function clearRecents() {
    try { await chrome.storage.local.remove(RECENTS_KEY); } catch (e) {}
  }

  // --------------------------------------------------------------------- ui
  var fab = null, dock = null, sheet = null;
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }
  function mountUi() {
    // No floating pill: the wallet's top bar has a Browser action. This keeps
    // the launcher sheet + tab plumbing, but skips the overlay that used to sit
    // on top of the balance list. NOTE: the stylesheet below MUST still run —
    // returning early here left the sheet unstyled, and an unstyled fixed sheet
    // became a block at the bottom of the document, which is why pressing
    // Browser scrolled the page to the bottom instead of opening a screen.
    const NO_FAB = true;
    if (fab || !document.body) return;
    var style = document.createElement('style');
    style.textContent = [
      '#starport-br-fab{position:fixed;right:10px;top:calc(92px + env(safe-area-inset-top));z-index:2147483000;',
      'background:rgba(20,27,60,.92);color:#E8EAF6;border:1px solid rgba(140,158,255,.45);border-radius:999px;',
      'padding:8px 12px;font:600 11.5px system-ui;letter-spacing:.02em;opacity:.82;width:auto;margin:0;',
      'box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;transition:opacity .2s}',
      '#starport-br-dock{position:fixed;left:10px;right:110px;top:calc(92px + env(safe-area-inset-top));z-index:2147483000;',
      'display:none;gap:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
      '#starport-br-dock button:first-child{margin-left:auto}',   // right-aligned, still scrollable when it overflows
      '#starport-br-dock::-webkit-scrollbar{display:none}',
      '#starport-br-dock button{flex:none;width:auto;margin:0;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
      'background:rgba(20,27,60,.94);color:#E8EAF6;border:1px solid rgba(140,158,255,.45);border-radius:999px;',
      'padding:8px 12px;font:600 11.5px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}',
      '#starport-br-dock button.on{background:rgba(61,90,254,.94);border-color:transparent;color:#fff}',
      '#starport-br-dock button:active{transform:scale(.97)}',
      '#starport-br-fab:active{opacity:1;transform:scale(.97)}',
      '#starport-br-sheet{position:fixed;inset:0;z-index:2147483001;background:#0B1026;color:#E8EAF6;display:none;',
      'flex-direction:column;overflow:auto;box-sizing:border-box;',
      'padding:calc(14px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom))}',
      '#starport-br-sheet *{box-sizing:border-box}',
      '#starport-br-sheet h2{font:700 18px system-ui;margin:0}',
      '#starport-br-sheet .head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}',
      '#starport-br-sheet .sub{font-size:11px;color:#8C9EFF;margin:0 0 12px}',
      '#starport-br-sheet .label{font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8C9EFF;margin:14px 0 6px}',
      '#starport-br-sheet button{font:600 13px system-ui;border:none;border-radius:8px;padding:11px;margin:0;cursor:pointer;width:auto}',
      '#starport-br-sheet .primary{background:#3D5AFE;color:#fff}',
      '#starport-br-sheet .ghost{background:#141B3C;color:#E8EAF6;border:1px solid #2A3160}',
      '#starport-br-sheet .link{background:transparent;color:#8C9EFF;padding:4px 0;font-weight:500;font-size:11px;border:none;box-shadow:none;text-align:left;align-self:flex-start}',
      '#starport-br-sheet form{display:flex;gap:8px;margin:0}',
      '#starport-br-sheet input{flex:1;min-width:0;width:auto;margin:0;background:#141B3C;color:inherit;border:1px solid #2A3160;border-radius:8px;padding:11px;font:14px system-ui}',
      '#starport-br-sheet .err{color:#FFAB91;font-size:12px;margin-top:8px;min-height:15px;word-break:break-word}',
      '#starport-br-sheet .tab{display:flex;gap:6px;margin:0 0 6px}',
      '#starport-br-sheet .tab .go{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
      'background:#141B3C;color:#E8EAF6;border:1px solid #2A3160;font:500 13px ui-monospace,monospace}',
      '#starport-br-sheet .tab .go.on{border-color:#3D5AFE;background:#1A2350}',
      '#starport-br-sheet .tab .x{flex:none;width:42px;background:#141B3C;color:#8C9EFF;border:1px solid #2A3160;font-size:16px;padding:8px 0}',
      '#starport-br-sheet .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '#starport-br-sheet .tile{background:#141B3C;border:1px solid #2A3160;border-radius:10px;padding:10px 12px;text-align:left;color:#E8EAF6}',
      '#starport-br-sheet .tile b{display:block;font-size:13px}',
      '#starport-br-sheet .tile span{display:block;font-size:10px;font-weight:400;color:#8C9EFF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#starport-br-sheet .row{display:block;width:100%;background:#141B3C;border:1px solid #2A3160;border-radius:8px;padding:10px 12px;',
      'margin:0 0 6px;text-align:left;color:#E8EAF6;font:500 13px ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#starport-br-sheet .note{font-size:11px;line-height:1.45;color:#8C9EFF;margin-top:16px}'
    ].join('');
    document.head.appendChild(style);

    if (!NO_FAB) {
      fab = el('button', { id: 'starport-br-fab', type: 'button' });
      fab.onclick = function () {
        if (state.open && state.tabs.length) resume(state.activeId || state.tabs[0].id);
        else openSheet();
      };
      document.body.appendChild(fab);
    }
    dock = el('div', { id: 'starport-br-dock', role: 'navigation', 'aria-label': 'Open browser tabs' });
    document.body.appendChild(dock);
    new MutationObserver(function () {
      if (!NO_FAB && !document.getElementById('starport-br-fab')) document.body.appendChild(fab);
      if (!document.getElementById('starport-br-dock')) document.body.appendChild(dock);
    }).observe(document.body, { childList: true });
    if (!NO_FAB) {
      placeFab();
      [300, 1200, 3000].forEach(function (t) { setTimeout(placeFab, t); });
      globalThis.addEventListener('resize', placeFab);
    }
    refreshUi();
  }
  // Sit to the left of the WalletConnect button when it exists, else below the header.
  function placeFab() {
    if (!fab) return;
    var wc = document.getElementById('starport-wc-fab');
    var r = wc && wc.getBoundingClientRect();
    if (r && r.width > 0 && r.left > 120) {
      fab.style.top = Math.round(r.top) + 'px';
      fab.style.right = Math.round(globalThis.innerWidth - r.left + 8) + 'px';
    } else {
      fab.style.top = ''; fab.style.right = '';
    }
    // The tab chips share the Browser button's row, to its left.
    if (dock) {
      var f = fab.getBoundingClientRect();
      if (f.width > 0) {
        dock.style.top = Math.round(f.top) + 'px';
        dock.style.right = Math.round(globalThis.innerWidth - f.left + 6) + 'px';
      }
    }
  }
  // While the user is in the wallet with tabs still open, show one chip per
  // tab: a single tap goes straight back to that tab.
  function renderDock() {
    // Tabs belong inside the browser, not spread across the wallet home.
    // The Browser button already carries a count; one tap returns to the tab
    // that was last on screen.
    if (dock) { dock.style.display = 'none'; dock.textContent = ''; }
    return;
    /* legacy per-tab chips — kept for reference, unreachable
    var show = state.open && !state.visible && !state.hiddenForApproval && state.tabs.length > 0;
    dock.textContent = '';
    dock.style.display = show ? 'flex' : 'none';
    if (!show) return;
    state.tabs.forEach(function (t) {
      var b = el('button', { type: 'button', title: 'Back to ' + tabLabel(t) }, '\u21A9 ' + tabLabel(t));
      if (t.id === state.activeId) b.className = 'on';
      b.onclick = function () { resume(t.id); };
      dock.appendChild(b);
    });
    */
  }
  function refreshUi() {
    if (fab) {
      fab.textContent = '\uD83C\uDF10 Browser' + (state.open && state.tabs.length ? ' \u00B7 ' + state.tabs.length : '');
      placeFab();
    }
    renderDock();
    if (sheet && sheet.style.display !== 'none') renderSheet();
  }
  /** Create the launcher sheet without any floating button. */
  function mountSheetOnly() {
    if (!sheet && document.body) {
      sheet = el('div', { id: 'starport-br-sheet' });
      document.body.appendChild(sheet);
    }
  }

  function openSheet() {
    if (!sheet) {
      sheet = el('div', { id: 'starport-br-sheet' });
      document.body.appendChild(sheet);
    }
    sheet.style.display = 'flex';
    renderSheet();
  }
  function closeSheet() { if (sheet) sheet.style.display = 'none'; }

  var renderSeq = 0;
  async function renderSheet() {
    if (!sheet) return;
    var seq = ++renderSeq;
    var recents = await getRecents();
    if (seq !== renderSeq || sheet.style.display === 'none') return;
    var keep = sheet.querySelector('#sbr-url');
    var typed = keep ? keep.value : '';
    sheet.textContent = '';

    var head = el('div', { 'class': 'head' });
    head.appendChild(el('h2', null, 'Browser'));
    var done = el('button', { 'class': 'ghost', type: 'button' }, 'Close');
    done.onclick = closeSheet;
    head.appendChild(done);
    sheet.appendChild(head);
    sheet.appendChild(el('p', { 'class': 'sub' }, 'Open a crypto site with Starport connected.'));

    if (state.open && state.tabs.length) {
      sheet.appendChild(el('div', { 'class': 'label' }, 'Open tabs'));
      state.tabs.forEach(function (t) {
        var row = el('div', { 'class': 'tab' });
        var go = el('button', { 'class': 'go' + (t.id === state.activeId ? ' on' : ''), type: 'button' }, tabLabel(t));
        go.onclick = function () { resume(t.id); };
        var x = el('button', { 'class': 'x', type: 'button', 'aria-label': 'Close ' + tabLabel(t) }, '\u00D7');
        x.onclick = function () { closeTab(t.id); };
        row.appendChild(go); row.appendChild(x);
        sheet.appendChild(row);
      });
      var all = el('button', { 'class': 'link', type: 'button' }, 'Close all tabs');
      all.onclick = function () { close(); };
      sheet.appendChild(all);
      sheet.appendChild(el('div', { 'class': 'label' }, 'New tab'));
    }

    var form = el('form', { autocomplete: 'off', novalidate: '' });
    var input = el('input', { id: 'sbr-url', type: 'text', inputmode: 'url', enterkeyhint: 'go', autocapitalize: 'off', autocorrect: 'off',
      spellcheck: 'false', placeholder: 'Site address, e.g. app.xdex.xyz' });
    input.value = typed;
    var go = el('button', { 'class': 'primary', type: 'submit' }, 'Go');
    var err = el('div', { 'class': 'err', id: 'sbr-err' });
    form.appendChild(input); form.appendChild(go);
    form.onsubmit = function (ev) { ev.preventDefault(); launch(input.value, err); };
    sheet.appendChild(form);
    sheet.appendChild(err);

    sheet.appendChild(el('div', { 'class': 'label' }, 'Shortcuts'));
    var grid = el('div', { 'class': 'grid' });
    SHORTCUTS.forEach(function (s) {
      var t = el('button', { 'class': 'tile', type: 'button' });
      t.appendChild(el('b', null, s.name));
      t.appendChild(el('span', null, s.host + ' · ' + s.note));
      t.onclick = function () { launch('https://' + s.host, err); };
      grid.appendChild(t);
    });
    sheet.appendChild(grid);

    if (recents.length) {
      sheet.appendChild(el('div', { 'class': 'label' }, 'Recent'));
      recents.forEach(function (o) {
        var r = el('button', { 'class': 'row', type: 'button' }, hostOf(o));
        r.onclick = function () { launch(o, err); };
        sheet.appendChild(r);
      });
      var clr = el('button', { 'class': 'link', type: 'button' }, 'Clear recent sites');
      clr.onclick = function () { clearRecents().then(renderSheet); };
      sheet.appendChild(clr);
    }

    sheet.appendChild(el('div', { 'class': 'note' },
      'A site sees your address only after you approve a connection, and every signature or ' +
      'transaction asks you first. Check the address at the top of the browser before you approve anything.'));
  }
  function launch(value, errEl) {
    if (errEl) errEl.textContent = '';
    open(value).catch(function (e) {
      if (errEl) errEl.textContent = String((e && e.message) || e);
    });
  }

  // ------------------------------------------------------------------- boot
  var booted = false;
  function boot() {
    if (booted) return;
    var p = plugin();
    if (!p || typeof p.addListener !== 'function') return;   // not the Android shell
    booted = true;
    p.addListener('rpc', onRpc);
    p.addListener('state', onState);
    p.addListener('launcher', function () { openSheet(); });   // "+" in the browser
    hookApprovalWindows();
    mountUi();
    // Re-sync after a WebView reload while a native session is still open.
    if (p.getState) {
      Promise.resolve(p.getState()).then(function (s) { if (s && s.open) onState(s); }).catch(function () {});
    }
  }

  /** Hide every browser surface — used when the wallet locks so tabs cannot
   *  float over the unlock screen. */
  function hideAll() {
    try { if (dock) dock.style.display = 'none'; } catch (e) {}
    try { if (fab) fab.style.display = 'none'; } catch (e) {}
    try { if (sheet) sheet.style.display = 'none'; } catch (e) {}
    try {
      var p = plugin();
      if (p && p.close) p.close().catch(function () {});
    } catch (e) {}
  }

  globalThis.__StarportBrowser = {
    open: open, resume: resume, closeTab: closeTab, close: close, openUI: openSheet, closeUI: closeSheet, hideAll: hideAll,
    normalizeUrl: normalizeUrl, providerScript: providerScript, state: state, _onRpc: onRpc
  };
  // Name used by the 0.1.0 handoff.
  globalThis.StarPortBrowser = globalThis.__StarportBrowser;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
