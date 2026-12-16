/*
 * starport-mobile-shim.js
 * ---------------------------------------------------------------------------
 * Chrome-extension API compatibility layer for the Starport Android shell.
 *
 * The Starport wallet was written as a Chrome MV3 extension. On Android there
 * is no `chrome` namespace, no service worker, and no extension storage. This
 * shim defines a faithful-enough `window.chrome` so the SAME bundled popup.js
 * runs unchanged inside the Capacitor WebView.
 *
 * It is loaded as a classic <script> BEFORE popup.js (see scripts/prepare-www.mjs).
 *
 * Mapping summary (chrome.* -> mobile):
 *   chrome.storage.local.*      -> in-memory Map, persisted to @capacitor/preferences
 *                                  (with a localStorage mirror as a fast, race-free cache).
 *                                  SENSITIVE keys (vault blob, accounts, passphrase,
 *                                  API keys — see isSensitive()) are instead routed to
 *                                  the native SecureVault plugin = Android-Keystore-backed
 *                                  EncryptedSharedPreferences. They are NEVER written to
 *                                  plain Preferences or the localStorage mirror. A legacy
 *                                  plaintext copy is migrated into SecureVault on first
 *                                  hydrate and purged from the plain store.
 *   chrome.storage.session.*    -> in-memory Map only (memory-backed; cleared on app
 *                                  restart, which is exactly the extension's contract and
 *                                  also enforces re-unlock on device restart).
 *   chrome.storage.onChanged    -> real change events (old/new value per key).
 *   chrome.runtime.getURL(p)    -> absolute URL against the WebView origin
 *                                  (https://localhost/...) so fetch() finds the wasm.
 *   chrome.runtime.getManifest()-> the real manifest.json, injected by the build.
 *   chrome.runtime.sendMessage  -> dispatches on a shared in-WebView message bus
 *                                  (window.__starportBus); background.js (the
 *                                  wallet's real signer) registers its onMessage
 *                                  listener there. A fabricated `sender` is derived
 *                                  from the caller's own document.
 *   chrome.windows.create/remove-> mounts the requested page (approval.html) in an
 *                                  in-page iframe overlay and fires onRemoved; the
 *                                  approval ids are passed to the iframe via query
 *                                  params so its sender matches.
 *   chrome.__starport.sendProviderRequest -> submit a dApp request with a
 *                                  content-script-style sender (used by the
 *                                  WalletConnect wallet module).
 *   chrome.alarms.*             -> setTimeout-based (best effort).
 *   chrome.tabs.create(url)     -> in-app routing. A same-origin extension
 *                                  page is opened by navigating this WebView
 *                                  (full-screen route); an external URL is
 *                                  handed to the platform browser. The in-memory
 *                                  session is handed off across the route so the
 *                                  wallet page's session is shared. (The removed
 *                                  zcash.html route is blocked — see below.)
 *   chrome.tabs.* (other) / action / sidePanel / declarativeNetRequest /
 *   management / permissions    -> inert stubs.
 *
 * NOT provided: content-script / dApp injection into real web pages (content.js,
 * inpage.js) — on mobile there is no page to inject into. dApp connectivity is
 * provided instead via WalletConnect (see WALLETCONNECT.md).
 */
(function () {
  'use strict';

  // If a real chrome.* already exists (running the extension for real), keep it.
  if (globalThis.chrome && globalThis.chrome.storage && globalThis.chrome.storage.local) return;

  var Manifest = globalThis.__STARPORT_MANIFEST__ || { version: '0.0.0', version_name: '0.0.0-mobile' };

  // @capacitor/preferences native plugin (exposed on the global bridge on-device).
  // Resolved LAZILY: Capacitor injects its bridge at document-start, but resolve
  // at call time anyway so we never permanently latch onto a not-yet-ready bridge.
  function prefs() {
    try {
      return (
        (globalThis.Capacitor &&
          globalThis.Capacitor.Plugins &&
          globalThis.Capacitor.Plugins.Preferences) ||
        null
      );
    } catch (e) { return null; }
  }
  // Wait (briefly) for the native bridge to expose Preferences before hydrating.
  function waitForPreferences(timeoutMs) {
    return new Promise(function (resolve) {
      var deadline = Date.now() + (timeoutMs || 0);
      (function poll() {
        var p = prefs();
        if (p) return resolve(p);
        if (Date.now() >= deadline) return resolve(null);
        setTimeout(poll, 50);
      })();
    });
  }

  // Native SecureVault plugin: Android Keystore-backed EncryptedSharedPreferences.
  // Same JS shape as Preferences (get/set/remove/clear/keys). Resolved lazily so a
  // not-yet-ready bridge is never latched onto. Absent on desktop/dev, where the
  // shim transparently falls back to plain Preferences (same as before).
  function __spVaultPlugin() {
    // Android lists SecureVault in Capacitor.Plugins. iOS registers it as an
    // app-local plugin (MainViewController), which Capacitor does not pre-list,
    // so reach it through registerPlugin once the native side reports it.
    try {
      var C = globalThis.Capacitor;
      if (!C) return null;
      if (C.Plugins && C.Plugins.SecureVault) return C.Plugins.SecureVault;
      if (globalThis.__spSecureVaultReg) return globalThis.__spSecureVaultReg;
      if (typeof C.isPluginAvailable === 'function' && C.isPluginAvailable('SecureVault') &&
          typeof C.registerPlugin === 'function') {
        globalThis.__spSecureVaultReg = C.registerPlugin('SecureVault');
        return globalThis.__spSecureVaultReg;
      }
    } catch (e) {}
    return null;
  }
  function secureVault() { return __spVaultPlugin(); }
  function waitForSecureVault(timeoutMs) {
    return new Promise(function (resolve) {
      var deadline = Date.now() + (timeoutMs || 0);
      (function poll() {
        var p = secureVault();
        if (p) return resolve(p);
        if (Date.now() >= deadline) return resolve(null);
        setTimeout(poll, 50);
      })();
    });
  }

  // ------------------------------------------------------------------ security
  // Which chrome.storage.local keys hold secrets and must be encrypted at rest
  // by the Keystore-backed store. Two belts: an explicit allowlist of the keys
  // the wallet uses today, plus a name pattern so future secret keys are covered
  // by default. Everything else (UI state, last-viewed network, caches) stays in
  // plain Preferences.
  var SECURE_EXACT = {
    'starport_vault': 1,             // sealed (PBKDF2+AES-GCM) mnemonic vault
    'starport_accounts': 1,          // account registry (carries sealed seed/key blobs)
    'starport_passphrase_blob': 1,   // sealed BIP-39 passphrase
    'starport_has_passphrase': 1,    // flag coupled to the passphrase blob
    'starport_trongrid_key': 1,      // TronGrid API key
    'starport_unisat_key': 1         // UniSat API key
  };
  var SECURE_PATTERN = /(^|_)(vault|mnemonic|seed|passphrase|privkey|rawkey|secret|api_?key|key)(_|$)/i;
  function isSensitive(key) {
    if (!key) return false;
    var k = String(key);
    if (SECURE_EXACT[k]) return true;
    return SECURE_PATTERN.test(k);
  }

  function event() {
    var set = new Set();
    return {
      addListener: function (fn) { if (fn) set.add(fn); },
      removeListener: function (fn) { set.delete(fn); },
      hasListener: function (fn) { return set.has(fn); },
      _fire: function () { var a = arguments; set.forEach(function (fn) { try { fn.apply(null, a); } catch (e) { console.error('[shim] listener error', e); } }); },
    };
  }

  // --------------------------------------------------------------- local area
  // Persistent key/value store (chrome.storage.local).
  var LS_CACHE = 'starport_mobile_ls_cache_v1';
  var store = new Map();

  // Secrets found in a legacy mirror are NOT loaded directly; they are held for
  // migration into SecureVault during hydration (then dropped from the mirror).
  var pendingMigration = [];
  try {
    var cached = JSON.parse(localStorage.getItem(LS_CACHE) || '{}');
    Object.keys(cached).forEach(function (k) {
      if (isSensitive(k)) { pendingMigration.push([k, cached[k]]); return; }
      store.set(k, cached[k]);
    });
  } catch (e) { /* first run */ }

  // The localStorage mirror is a cold-start CACHE, never a home for secrets:
  // sensitive keys are excluded so the vault blob never lands in WebView
  // localStorage (which is itself a plain file on disk).
  function snapshot() {
    var out = {};
    store.forEach(function (v, k) { if (!isSensitive(k)) out[k] = v; });
    return out;
  }
  function writeCache() { try { localStorage.setItem(LS_CACHE, JSON.stringify(snapshot())); } catch (e) { console.warn('[shim] localStorage cache write failed', e); } }

  // Route a write to the correct backend. Sensitive keys go to the Keystore-backed
  // plugin and any legacy plaintext copy is purged from plain Preferences.
  function toPrefs(key, value) {
    var json = JSON.stringify(value);
    var s = secureVault();
    if (isSensitive(key) && s) {
      try { s.set({ key: key, value: json }).catch(function () {}); } catch (e) {}
      var p = prefs(); // purge any pre-upgrade plaintext residue
      if (p) { try { p.remove({ key: key }).catch(function () {}); } catch (e) {} }
      return;
    }
    var p2 = prefs();
    if (p2) { try { p2.set({ key: key, value: json }).catch(function () {}); } catch (e) {} }
  }
  function delPrefs(key) {
    var s = secureVault();
    if (isSensitive(key) && s) { try { s.remove({ key: key }).catch(function () {}); } catch (e) {} }
    // Always clear the plain store too — no plaintext residue for sensitive keys.
    var p = prefs();
    if (p) { try { p.remove({ key: key }).catch(function () {}); } catch (e) {} }
  }

  // Hydrate from the native stores. Every get/set awaits this, so there is no
  // race between the first UI read and the stores becoming available. Sensitive
  // keys come from SecureVault; the rest from Preferences; legacy plaintext
  // secrets found in Preferences/localStorage are migrated into SecureVault.
  var localReady = (async function () {
    // (a) migrate secrets stashed from a pre-upgrade localStorage mirror
    if (pendingMigration.length) {
      var svm = await waitForSecureVault(3000);
      for (var m = 0; m < pendingMigration.length; m++) {
        var mk = pendingMigration[m][0], mv = pendingMigration[m][1];
        if (!store.has(mk)) store.set(mk, mv);
        if (svm) { try { await svm.set({ key: mk, value: JSON.stringify(mv) }); } catch (e) {} }
        else { toPrefs(mk, mv); } // no Keystore backend (dev): keep legacy behaviour
      }
      pendingMigration.length = 0;
    }

    // (b) plain Preferences -> in-memory map (migrating any plaintext secrets out)
    var p = await waitForPreferences(3000);
    if (p) {
      try {
        var res = await p.keys();
        var keys = (res && res.keys) || [];
        var sv = keys.some(isSensitive) ? await waitForSecureVault(3000) : secureVault();
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i];
          var got = await p.get({ key: k });
          var raw = got && typeof got.value === 'string' ? got.value : null;
          if (raw == null) continue;
          if (isSensitive(k)) {
            // upgrade path: move a pre-upgrade plaintext secret into SecureVault
            if (sv) {
              try { await sv.set({ key: k, value: raw }); await p.remove({ key: k }); } catch (e) {}
            }
            if (store.has(k)) continue;
            try { store.set(k, JSON.parse(raw)); } catch (e) {}
            continue;
          }
          if (store.has(k)) continue; // the localStorage mirror is newer/applied already
          try { store.set(k, JSON.parse(raw)); } catch (e) {}
        }
      } catch (e) { console.warn('[shim] Preferences hydrate failed', e); }
    }

    // (c) SecureVault -> in-memory map
    var sv2 = await waitForSecureVault(3000);
    if (sv2) {
      try {
        var sres = await sv2.keys();
        var skeys = (sres && sres.keys) || [];
        for (var j = 0; j < skeys.length; j++) {
          var sk = skeys[j];
          if (store.has(sk)) continue;
          var sgot = await sv2.get({ key: sk });
          if (sgot && typeof sgot.value === 'string') {
            try { store.set(sk, JSON.parse(sgot.value)); } catch (e) {}
          }
        }
      } catch (e) { console.warn('[shim] SecureVault hydrate failed', e); }
    }
    writeCache();
  })();

  // ------------------------------------------------------------- session area
  // Memory-backed store (chrome.storage.session) — intentionally NOT persisted.
  //
  // In the extension, storage.session lives at the BROWSER level and is shared
  // by every extension page (the popup, the approval surface, and any page
  // opened with chrome.tabs.create). On mobile there is ONE WebView, so opening
  // another extension page is an in-app NAVIGATION -> a new document whose shim
  // would otherwise start with an EMPTY session map and wrongly report "wallet
  // locked".
  //
  // The session therefore hands off across a same-tab navigation through
  // `window.name` — a browsing-context string that survives a same-origin
  // navigation and is NEVER written to disk (it keeps the same in-memory-only
  // trust model as storage.session). Whenever the session key is removed
  // (lock / expiry / auto-lock) the handoff is wiped, so going "back" can never
  // replay a session that was locked on another route.
  var SESSION_KEY = 'starport_session';
  var SESSION_NAME_PREFIX = 'starport.session:';
  var sessionStore = new Map();
  try {
    var __name = String(globalThis.name || '');
    if (__name.indexOf(SESSION_NAME_PREFIX) === 0) {
      var __handoff = JSON.parse(__name.slice(SESSION_NAME_PREFIX.length));
      Object.keys(__handoff || {}).forEach(function (k) { sessionStore.set(k, __handoff[k]); });
    }
  } catch (e) { /* malformed handoff — start with an empty session */ }
  function handOffSession() {
    try {
      var out = {};
      sessionStore.forEach(function (v, k) { out[k] = v; });
      globalThis.name = SESSION_NAME_PREFIX + JSON.stringify(out);
    } catch (e) { /* window.name unavailable — the session simply won't survive the route */ }
  }
  function clearSessionHandoff() {
    try { if (String(globalThis.name || '').indexOf(SESSION_NAME_PREFIX) === 0) globalThis.name = ''; } catch (e) {}
  }

  // -------------------------------------------------------------- change fanout
  var changeListeners = new Set();
  function fireChanges(area, changes) {
    if (!changes || Object.keys(changes).length === 0) return;
    // A cleared wallet session must not survive in the navigation handoff.
    if (area === 'session' && changes[SESSION_KEY] && changes[SESSION_KEY].newValue === undefined) clearSessionHandoff();
    changeListeners.forEach(function (fn) { try { fn(changes, area); } catch (e) { console.error('[shim] onChanged listener error', e); } });
  }

  function normalizeGet(keys) {
    // returns { list: string[] | null, defaults: object | null }
    if (keys === null || keys === undefined) return { list: null, defaults: null };
    if (typeof keys === 'string') return { list: [keys], defaults: null };
    if (Array.isArray(keys)) return { list: keys.slice(), defaults: null };
    if (typeof keys === 'object') return { list: Object.keys(keys), defaults: keys };
    return { list: null, defaults: null };
  }

  function makeArea(name, map, ready, persistent) {
    return {
      QUOTA_BYTES: 10485760,
      get: function (keys) {
        return Promise.resolve(ready).then(function () {
          var n = normalizeGet(keys);
          var out = {};
          if (n.list === null) { map.forEach(function (v, k) { out[k] = v; }); return out; }
          n.list.forEach(function (k) {
            if (map.has(k)) out[k] = map.get(k);
            else if (n.defaults && k in n.defaults) out[k] = n.defaults[k];
          });
          return out;
        });
      },
      set: function (items) {
        return Promise.resolve(ready).then(function () {
          var changes = {};
          Object.keys(items || {}).forEach(function (k) {
            var oldValue = map.has(k) ? map.get(k) : undefined;
            var v = items[k];
            if (v === undefined) {
              if (map.delete(k)) { changes[k] = { oldValue: oldValue }; if (persistent) delPrefs(k); }
              return;
            }
            map.set(k, v);
            changes[k] = { oldValue: oldValue, newValue: v };
            if (persistent) toPrefs(k, v);
          });
          if (persistent) writeCache();
          fireChanges(name, changes);
        });
      },
      remove: function (keys) {
        return Promise.resolve(ready).then(function () {
          var list = Array.isArray(keys) ? keys.slice() : [keys];
          var changes = {};
          list.forEach(function (k) {
            if (map.has(k)) { changes[k] = { oldValue: map.get(k) }; map.delete(k); if (persistent) delPrefs(k); }
          });
          if (persistent) writeCache();
          fireChanges(name, changes);
        });
      },
      clear: function () {
        return Promise.resolve(ready).then(function () {
          var changes = {};
          map.forEach(function (v, k) { changes[k] = { oldValue: v }; });
          map.clear();
          if (persistent) {
            writeCache();
            var p = prefs(); if (p) { try { p.clear().catch(function () {}); } catch (e) {} }
            var s = secureVault(); if (s) { try { s.clear().catch(function () {}); } catch (e) {} }
          }
          fireChanges(name, changes);
        });
      },
      getBytesInUse: function (keys) {
        return Promise.resolve(ready).then(function () {
          var n = normalizeGet(keys);
          var total = 0;
          if (n.list === null) { map.forEach(function (v, k) { total += (k.length + JSON.stringify(v).length) * 2; }); }
          else n.list.forEach(function (k) { if (map.has(k)) total += (k.length + JSON.stringify(map.get(k)).length) * 2; });
          return total;
        });
      },
    };
  }

  var storage = {
    local: makeArea('local', store, localReady, true),
    session: makeArea('session', sessionStore, Promise.resolve(), false),
    onChanged: {
      addListener: function (fn) { if (fn) changeListeners.add(fn); },
      removeListener: function (fn) { changeListeners.delete(fn); },
      hasListener: function (fn) { return changeListeners.has(fn); },
    },
  };
  // chrome.storage.sync is not used by the wallet; alias to local to be safe.
  storage.sync = storage.local;

  // ====================================================================== BUS
  // A single in-WebView message bus standing in for the extension's runtime
  // message port. background.js (loaded into the WebView as the wallet's real
  // signer) registers its onMessage listener here; the popup page and the
  // approval iframe send to it. The approval surface is an in-page iframe (a
  // second document), so the bus lives on the TOP window so both documents
  // reach the SAME listener set. It is NOT a chrome.* object — a dispatch table.
  var RUNTIME_ID = 'starport-mobile';
  var EXT_ORIGIN = 'chrome-extension://' + RUNTIME_ID;

  function resolveUrl(p) {
    // Resolve against the WebView ORIGIN ROOT (not the current document) so
    // getURL('') is a clean prefix (https://localhost/) — background.js checks
    // `sender.url.startsWith(getURL(''))` to recognise its own pages.
    var base = (globalThis.location && globalThis.location.origin ? globalThis.location.origin + '/' : 'https://localhost/');
    try { return new URL(String(p || ''), base).href; } catch (e) { return String(p || ''); }
  }

  function topWindow() { try { return globalThis.top || globalThis; } catch (e) { return globalThis; } }
  function getBus() {
    var t = topWindow();
    if (!t.__starportBus) {
      t.__starportBus = {
        listeners: [],
        send: function (msg, sender, cb) {
          var bus = t.__starportBus;
          var responded = false;
          var handled = false;
          var listeners = bus.listeners.slice();
          function respond(resp) {
            if (responded) return; responded = true;
            if (cb) { try { cb(resp); } catch (e) { console.error('[shim] sendResponse callback error', e); } }
          }
          for (var i = 0; i < listeners.length; i++) {
            try {
              // A listener returning true means "I will answer asynchronously".
              if (listeners[i](msg, sender, respond) === true) handled = true;
            } catch (e) { console.error('[shim] onMessage listener error', e); }
          }
          if (!handled && !responded) setTimeout(function () { respond(undefined); }, 0);
        },
      };
    }
    return t.__starportBus;
  }

  // Who is sending? Determined from THIS document's own location (never from
  // the message body), mirroring how a browser supplies `sender` to a real
  // extension. background.js re-derives its authorisation context from these
  // fields, so they must accurately describe the calling document.
  function inIframe() { try { return !!(globalThis.top && globalThis.top !== globalThis); } catch (e) { return true; } }
  function currentSender() {
    var path = (globalThis.location && globalThis.location.pathname) || '';
    if (/\/approval\.html$/.test(path)) {
      var q = new URLSearchParams((globalThis.location && globalThis.location.search) || '');
      return { id: RUNTIME_ID, url: globalThis.location.href, origin: EXT_ORIGIN,
        tab: { id: Number(q.get('__tid')) || 1, windowId: Number(q.get('__wid')) || 1 }, frameId: 0,
        documentId: 'starport-approval-' + (q.get('id') || '') };
    }
    if (inIframe()) {
      return { id: RUNTIME_ID, url: globalThis.location.href, origin: EXT_ORIGIN,
        tab: { id: 1, windowId: 1 }, frameId: 0, documentId: 'iframe:' + path };
    }
    return { id: RUNTIME_ID, url: resolveUrl('popup.html'), origin: EXT_ORIGIN,
      tab: { id: 1, windowId: 1 }, frameId: 0, documentId: 'starport-popup' };
  }

  // -------------------------------------------------------------------- runtime
  var runtime = {
    id: RUNTIME_ID,
    lastError: undefined,
    getURL: function (p) { return resolveUrl(p); },
    getManifest: function () { return Manifest; },
    sendMessage: function (msg, cb) {
      var bus = getBus();
      var sender = currentSender();
      return new Promise(function (resolve) {
        bus.send(msg, sender, function (resp) {
          // Mirror Chrome: lastError is set only when nothing/undefined came back.
          runtime.lastError = (resp === undefined)
            ? { message: 'The message port closed before a response was received.' } : undefined;
          if (typeof cb === 'function') { try { cb(resp); } catch (e) { console.error('[shim] sendMessage cb error', e); } }
          resolve(resp);
        });
      });
    },
    connect: function () { throw new Error('chrome.runtime.connect is not available in the Starport mobile milestone.'); },
    requestUpdateCheck: function () { return Promise.resolve({ status: 'no_update', version: Manifest.version }); },
    getPlatformInfo: function () { return Promise.resolve({ os: 'android', arch: 'arm64', nacl_arch: 'arm64' }); },
    reload: function () { if (globalThis.location) globalThis.location.reload(); },
    setUninstallURL: function () {},
    getContexts: function () { return Promise.resolve([]); },
    onMessage: {
      addListener: function (fn) { if (fn && getBus().listeners.indexOf(fn) < 0) getBus().listeners.push(fn); },
      removeListener: function (fn) { var l = getBus().listeners; var i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); },
      hasListener: function (fn) { return getBus().listeners.indexOf(fn) >= 0; },
    },
    onConnect: event(), onInstalled: event(), onStartup: event(), onUpdateAvailable: event(), onSuspend: event(),
  };

  // ------------------------------------------ provider bridge (WalletConnect)
  // WalletConnect is not a real content script, so it cannot be "sent from" a
  // page by the browser. The WC module (our own wallet code) calls this to
  // submit a dApp request as if it came from the dApp's page — sender.tab set,
  // sender.url the dApp URL, sender.origin the dApp origin. background.js then
  // applies its normal signGate/permission/approval/signing pipeline. The
  // origin here comes from the WalletConnect session metadata (a relay-verified
  // peer), not from a webpage — this is the mobile analogue of content.ts.
  runtime.__sendProviderRequest = function (p) {
    var sender = { id: RUNTIME_ID, url: p.url || 'https://walletconnect.invalid/',
      origin: p.origin || 'https://walletconnect.invalid/',
      tab: { id: p.tabId || 999, windowId: 1 }, frameId: 0,
      documentId: 'wc-dapp:' + (p.tabId || 999) };
    var bus = getBus();
    return new Promise(function (resolve) {
      var done = false;
      bus.send({ type: 'PROVIDER_REQUEST', origin: p.origin, chain: p.chain, method: p.method, params: p.params, compat: false }, sender, function (resp) {
        if (done) return; done = true; resolve(resp);
      });
      setTimeout(function () { if (!done) { done = true; resolve({ error: { code: -32603, message: 'The wallet did not respond in time.' } }); } }, 180000);
    });
  };

  // ----------------------------------------------------------------------- tabs
  // In-app routing for extension pages. Pages that live in www/ share the
  // WebView origin and open as a full-screen in-app route by navigating this
  // WebView; the browsing-context name carries the in-memory session across
  // that navigation (see the session area above). External http(s) links are
  // handed to the platform: Capacitor's WebViewClient turns a navigation to a
  // non-app origin into an ACTION_VIEW intent (system browser).
  function isInternalUrl(url) {
    try {
      var u = new URL(String(url || ''), resolveUrl(''));
      var here = new URL(resolveUrl(''));
      return u.origin === here.origin;
    } catch (e) { return false; }
  }
  var tabs = {
    create: function (opts) {
      var url = (opts && opts.url) || '';
      console.info('[shim] chrome.tabs.create ->', url);
      // The shielded-Zcash screen was pruned from the mobile build (see
      // scripts/prepare-www.mjs). Never dead-end into the removed page.
      if (typeof url === 'string' && url.indexOf('zcash.html') !== -1) {
        console.warn('[shim] chrome.tabs.create blocked: zcash.html is not part of the mobile build');
        return Promise.resolve({ id: 1, url: url });
      }
      try {
        if (isInternalUrl(url)) handOffSession();
        globalThis.location.assign(url);
      } catch (e) { console.warn('[shim] chrome.tabs.create navigation failed', e); }
      return Promise.resolve({ id: 1, url: url });
    },
    query: function () { return Promise.resolve([]); },
    get: function () { return Promise.resolve(null); },
    update: function () { return Promise.resolve({}); },
    remove: function () { return Promise.resolve(); },
    sendMessage: function () { return Promise.resolve(undefined); },
    onUpdated: event(), onRemoved: event(), onCreated: event(), onActivated: event(),
  };

  // -------------------------------------------------------------------- windows
  // background.js opens approval.html in a real chrome.windows popup. On mobile
  // there are no OS windows, so `create` mounts the requested page in an in-page
  // iframe overlay (same origin, so its shim reaches the shared bus). The ids
  // returned are handed to the iframe via query params so its fabricated sender
  // (windowId/tabId) matches — background.js binds an approval to its window.
  var windowsOnRemoved = event();
  var winSeq = 500;
  var windowsState = new Map();
  function overlayHost() {
    var r = document.getElementById('starport-window-host');
    if (!r) {
      r = document.createElement('div');
      r.id = 'starport-window-host';
      r.style.cssText = 'position:fixed;inset:0;z-index:2147483005;display:none;align-items:center;justify-content:center;background:rgba(3,6,18,.6)';
      (document.body || document.documentElement).appendChild(r);
    }
    return r;
  }
  function hideHostIfEmpty() {
    var h = document.getElementById('starport-window-host');
    if (h && windowsState.size === 0) h.style.display = 'none';
  }

  var windows = {
    getCurrent: function () { return Promise.resolve({ id: undefined }); },
    getLastFocused: function () { return Promise.resolve({ id: undefined }); },
    get: function (id) {
      if (!windowsState.has(id)) return Promise.resolve(null);
      return Promise.resolve({ id: Number(id), type: 'popup', tabs: [{ id: windowsState.get(id).tabId }] });
    },
    getAll: function () { return Promise.resolve(Array.from(windowsState.keys()).map(function (id) { return { id: id, type: 'popup' }; })); },
    create: function (opts) {
      opts = opts || {};
      var id = ++winSeq, tabId = ++winSeq;
      var host = overlayHost();
      var wrap = document.createElement('div');
      wrap.style.cssText = 'width:min(430px,94vw);height:min(600px,88vh);background:#0b1420;border:1px solid #2A3160;border-radius:14px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.65)';
      var url = String(opts.url || '');
      var iframe = document.createElement('iframe');
      iframe.style.cssText = 'width:100%;height:100%;border:0;background:#0b1420';
      iframe.setAttribute('src', url + (url.indexOf('?') >= 0 ? '&' : '?') + '__wid=' + id + '&__tid=' + tabId);
      wrap.appendChild(iframe); host.appendChild(wrap); host.style.display = 'flex';
      windowsState.set(id, { wrap: wrap, tabId: tabId });
      return Promise.resolve({ id: id, tabs: [{ id: tabId }], type: opts.type || 'popup' });
    },
    update: function () { return Promise.resolve({}); },
    remove: function (id) {
      var st = windowsState.get(Number(id));
      if (st) {
        try { st.wrap.remove(); } catch (e) {}
        windowsState.delete(Number(id));
        hideHostIfEmpty();
        windowsOnRemoved._fire(Number(id));
      }
      return Promise.resolve();
    },
    onRemoved: windowsOnRemoved, onCreated: event(), onFocusChanged: event(),
  };

  // The approval iframe asks to be closed (approval.js calls window.close() after
  // a decision). window.close() is a no-op for a script-inserted iframe, so the
  // iframe shim posts to the parent, which removes the overlay (→ onRemoved →
  // background rejects/closes consistently).
  // The LISTENER lives on the TOP page (the overlay host). The approval iframe
  // posts {__starportCloseWindow} to its parent after a decision.
  if (!inIframe()) {
    globalThis.addEventListener('message', function (ev) {
      var d = ev && ev.data;
      if (d && d.__starportCloseWindow != null) {
        try { windows.remove(Number(d.__starportCloseWindow)); } catch (e) {}
      }
    });
  }
  if (/\/approval\.html$/.test((globalThis.location && globalThis.location.pathname) || '')) {
    var __q = new URLSearchParams((globalThis.location && globalThis.location.search) || '');
    var __wid = Number(__q.get('__wid')) || 1;
    // window.close() is a no-op in a script-inserted iframe: ask the parent to
    // drop the overlay (→ windows.onRemoved → background rejects/closes too).
    globalThis.close = function () { try { topWindow().postMessage({ __starportCloseWindow: __wid }, '*'); } catch (e) {} };
  }

  // --------------------------------------------------------------------- alarms
  var alarms = (function () {
    var timers = new Map();
    var onAlarm = event();
    function schedule(name, info) {
      if (timers.has(name)) { clearTimeout(timers.get(name).t); timers.delete(name); }
      info = info || {};
      var periodMs = info.periodInMinutes ? info.periodInMinutes * 60000 : 0;
      var delayMs = info.delayInMinutes != null ? info.delayInMinutes * 60000
        : (info.when ? Math.max(0, info.when - Date.now()) : 0);
      var fire = function () {
        onAlarm._fire({ name: name });
        if (periodMs > 0) { var t = setTimeout(fire, periodMs); timers.set(name, { t: t }); }
        else timers.delete(name);
      };
      var t = setTimeout(fire, delayMs);
      timers.set(name, { t: t });
    }
    return {
      create: function (name, info) { if (typeof name === 'object' && name !== null) { info = name; name = info.name || ''; } schedule(name || '', info); },
      clear: function (name) { var had = timers.has(name); if (had) { clearTimeout(timers.get(name).t); timers.delete(name); } return Promise.resolve(had); },
      clearAll: function () { timers.forEach(function (v) { clearTimeout(v.t); }); timers.clear(); return Promise.resolve(true); },
      get: function (name) { return Promise.resolve(timers.has(name) ? { name: name } : undefined); },
      getAll: function () { return Promise.resolve(Array.from(timers.keys()).map(function (n) { return { name: n }; })); },
      onAlarm: onAlarm,
    };
  })();

  // --------------------------------------------------------------------- action
  var action = {
    setBadgeText: function () {}, setBadgeBackgroundColor: function () {}, setBadgeTextColor: function () {},
    getBadgeText: function () { return Promise.resolve({ text: '' }); }, setIcon: function () {}, setTitle: function () {}, setPopup: function () {},
    openPopup: function () { return Promise.resolve(); },
    onClicked: event(),
  };

  // ---------------------------------------------------------------- permissions
  var permissions = {
    request: function () { return Promise.resolve(true); },
    contains: function () { return Promise.resolve(true); },
    remove: function () { return Promise.resolve(true); },
    getAll: function () { return Promise.resolve({ permissions: [], origins: [] }); },
    onAdded: event(), onRemoved: event(),
  };

  var sidePanel = {
    open: function () { return Promise.resolve(); },
    setOptions: function () { return Promise.resolve(); },
    getOptions: function () { return Promise.resolve({}); },
    setPanelBehavior: function () { return Promise.resolve(); },
  };

  var declarativeNetRequest = {
    updateDynamicRules: function () { return Promise.resolve(); },
    getDynamicRules: function () { return Promise.resolve([]); },
    updateSessionRules: function () { return Promise.resolve(); },
    getSessionRules: function () { return Promise.resolve([]); },
    isRegexSupported: function () { return Promise.resolve({ isSupported: false, reason: 'unsupported' }); },
  };

  var management = {
    getSelf: function () {
      return Promise.resolve({ id: runtime.id, name: 'Starport', version: Manifest.version, installType: 'development', enabled: true, permissions: [], hostPermissions: [] });
    },
  };

  // ------------------------------------------------------------------- assemble
  globalThis.chrome = {
    storage: storage,
    runtime: runtime,
    tabs: tabs,
    windows: windows,
    alarms: alarms,
    action: action,
    permissions: permissions,
    sidePanel: sidePanel,
    declarativeNetRequest: declarativeNetRequest,
    management: management,
    i18n: { getMessage: function () { return ''; }, getUILanguage: function () { return 'en'; } },
    __starportMobileShim: true,
    // provider bridge used by the WalletConnect wallet module (see runtime.__sendProviderRequest)
    __starport: { sendProviderRequest: function (p) { return runtime.__sendProviderRequest(p); } },
  };

  // ---------------------------------------------- mobile UI: Private Zcash off
  // Shielded Zcash is not part of the mobile build: the threaded webzjs WASM
  // engine cannot run in the Android system WebView (no cross-origin isolation
  // / SharedArrayBuffer). The wallet still renders its two entry points
  // ("Private Zcash" in More tools and the "s-zcash" settings row); disable
  // them as an honest "coming soon" item so nothing dead-ends or crashes.
  // Re-applied on every render because the popup re-serialises views from
  // template strings (the observer runs after the template is inserted AND its
  // onclick assigned, in the same task).
  function neutralizeZcashEntrypoints() {
    try {
      var doc = globalThis.document;
      if (!doc) return;
      var ids = ['private-zcash', 's-zcash'];
      for (var i = 0; i < ids.length; i++) {
        var el = doc.getElementById(ids[i]);
        if (!el || el.getAttribute('data-starport-zcash-off') === '1') continue;
        el.setAttribute('data-starport-zcash-off', '1');
        try { el.onclick = null; } catch (e) {}
        el.setAttribute('disabled', 'disabled');
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('title', 'Private Zcash is not available on mobile yet.');
        el.style.opacity = '0.5';
        el.style.cursor = 'not-allowed';
        if (ids[i] === 's-zcash') {
          var small = el.querySelector('small');
          if (small) small.textContent = 'Coming soon to mobile';
        }
      }
    } catch (e) {}
  }
  function watchForZcashEntrypoints() {
    neutralizeZcashEntrypoints();
    try {
      var doc = globalThis.document;
      if (doc && typeof MutationObserver === 'function' && doc.documentElement) {
        var scheduled = false;
        var obs = new MutationObserver(function () {
          if (scheduled) return;
          scheduled = true;
          var run = function () { scheduled = false; neutralizeZcashEntrypoints(); };
          if (typeof globalThis.requestAnimationFrame === 'function') globalThis.requestAnimationFrame(run);
          else setTimeout(run, 16);
        });
        obs.observe(doc.documentElement, { childList: true, subtree: true });
      }
    } catch (e) {}
    // Belt and braces for late SPA renders that mutate before we observe.
    [800, 2000, 4000].forEach(function (t) { setTimeout(neutralizeZcashEntrypoints, t); });
  }
  if (globalThis.document) {
    if (globalThis.document.readyState === 'loading') {
      globalThis.document.addEventListener('DOMContentLoaded', watchForZcashEntrypoints, { once: true });
    } else {
      watchForZcashEntrypoints();
    }
  }

  console.info('[starport-mobile] chrome.* shim installed (preferences backend:', prefs() ? 'capacitor' : 'localStorage-only (will upgrade if bridge appears)', ')');
  console.info('[starport-mobile] runtime message bus ready (__starportBus); background.js signer will register on load.');
})();
