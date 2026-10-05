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
 *   chrome.runtime.sendMessage  -> honest {ok:false} (no background worker in this
 *                                  milestone; only used by the dApp custom-EVM UI).
 *   chrome.alarms.*             -> setTimeout-based (best effort).
 *   chrome.tabs / windows / action / sidePanel / declarativeNetRequest /
 *   management / permissions    -> inert stubs (single-page app, no dApps yet).
 *
 * NOT provided: content-script / dApp injection (content.js, inpage.js) and
 * WalletConnect. Those are deliberately out of scope for this milestone.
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
  function secureVault() {
    try {
      return (
        (globalThis.Capacitor &&
          globalThis.Capacitor.Plugins &&
          globalThis.Capacitor.Plugins.SecureVault) ||
        null
      );
    } catch (e) { return null; }
  }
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
  var sessionStore = new Map();

  // -------------------------------------------------------------- change fanout
  var changeListeners = new Set();
  function fireChanges(area, changes) {
    if (!changes || Object.keys(changes).length === 0) return;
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

  // -------------------------------------------------------------------- runtime
  var runtime = {
    id: 'starport-mobile',
    lastError: undefined,
    getURL: function (p) {
      var base = (globalThis.location && globalThis.location.href) || 'https://localhost/';
      try { return new URL(String(p || ''), base).href; } catch (e) { return String(p || ''); }
    },
    getManifest: function () { return Manifest; },
    sendMessage: function () {
      // No background service worker in the mobile milestone. Resolve with an
      // honest failure so callers surface "unavailable" instead of hanging.
      return Promise.resolve({ ok: false, error: 'Starport mobile milestone: background messaging is unavailable (no service worker).' });
    },
    connect: function () { throw new Error('chrome.runtime.connect is not available in the Starport mobile milestone.'); },
    requestUpdateCheck: function () { return Promise.resolve({ status: 'no_update', version: Manifest.version }); },
    getPlatformInfo: function () { return Promise.resolve({ os: 'android', arch: 'arm64', nacl_arch: 'arm64' }); },
    reload: function () { if (globalThis.location) globalThis.location.reload(); },
    setUninstallURL: function () {},
    getContexts: function () { return Promise.resolve([]); },
    onMessage: event(), onConnect: event(), onInstalled: event(), onStartup: event(), onUpdateAvailable: event(), onSuspend: event(),
  };

  // ----------------------------------------------------------------------- tabs
  var tabs = {
    create: function (opts) {
      console.info('[shim] chrome.tabs.create is a no-op on mobile:', opts && opts.url);
      return Promise.resolve({ id: 1, url: (opts && opts.url) || '' });
    },
    query: function () { return Promise.resolve([]); },
    get: function () { return Promise.resolve(null); },
    update: function () { return Promise.resolve({}); },
    remove: function () { return Promise.resolve(); },
    sendMessage: function () { return Promise.resolve(undefined); },
    onUpdated: event(), onRemoved: event(), onCreated: event(), onActivated: event(),
  };

  // -------------------------------------------------------------------- windows
  var windows = {
    getCurrent: function () { return Promise.resolve({ id: undefined }); },
    getLastFocused: function () { return Promise.resolve({ id: undefined }); },
    get: function () { return Promise.resolve(null); },
    getAll: function () { return Promise.resolve([]); },
    create: function () { return Promise.resolve({ id: 1 }); },
    update: function () { return Promise.resolve({}); },
    remove: function () { return Promise.resolve(); },
    onRemoved: event(), onCreated: event(), onFocusChanged: event(),
  };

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
  };

  console.info('[starport-mobile] chrome.* shim installed (preferences backend:', prefs() ? 'capacitor' : 'localStorage-only (will upgrade if bridge appears)', ')');
})();
