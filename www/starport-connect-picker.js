/* starport-connect-picker.js — "Connect with" account picker on the connect
 * approval (Dec 17).
 *
 * On a connect request for an EVM or Solana/X1 site, the approval lists the
 * accounts that can connect to that site and lets the user pick one, the way
 * Rabby does. Picking the open account changes nothing. Picking another one
 * asks for the wallet password (or Face ID / fingerprint where it is set up),
 * then switches accounts through the wallet's own account switcher and opens
 * the request again for the new account, so the user approves it with that
 * account showing. Nothing here holds or derives a key:
 *   - background.js lists the accounts that fit (SP_CONNECT_ACCOUNTS), checks
 *     the password with the same attempt limit as other password checks
 *     (SP_CONNECT_VERIFY) and re-opens the request (SP_CONNECT_REDO);
 *   - the switch itself is the wallet's normal one (__starportAccounts), which
 *     only exists when the wallet screen shares this document (the phone apps).
 */
(function () {
  'use strict';
  var id = null;
  var started = Date.now();
  try { id = new URLSearchParams(location.search).get('id'); } catch (e) { id = null; }
  if (!id || !globalThis.chrome || !chrome.runtime || !chrome.runtime.sendMessage) return;

  function send(msg) {
    return new Promise(function (res) {
      var done = false;
      function fin(v) { if (!done) { done = true; res(v); } }
      try {
        var r = chrome.runtime.sendMessage(msg, fin);
        if (r && typeof r.then === 'function') r.then(fin, function () { fin(null); });
      } catch (e) { fin(null); }
      setTimeout(function () { fin(null); }, 20000);
    });
  }
  function topWin() { try { return window.top && window.top.document ? window.top : window; } catch (e) { return window; } }
  function acctApi() { try { var a = topWin().__starportAccounts; return a && typeof a.switchWith === 'function' ? a : null; } catch (e) { return null; } }
  function bioPlugin() {
    try {
      var T = topWin(), C = T.Capacitor;
      var p = (C && C.Plugins && C.Plugins.SecureVault) || T.__spSecureVaultReg || null;
      return p && typeof p.biometricUnlock === 'function' ? p : null;
    } catch (e) { return null; }
  }
  function bioName() {
    try { var C = topWin().Capacitor; return C && C.getPlatform && C.getPlatform() === 'ios' ? 'Face ID' : 'fingerprint'; } catch (e) { return 'Face ID'; }
  }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function waitFor(sel, ms) {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function tick() {
        var n = document.querySelector(sel);
        if (n) return res(n);
        if (Date.now() - t0 > ms) return res(null);
        setTimeout(tick, 60);
      })();
    });
  }
  function mainButton() {
    var bs = document.querySelectorAll('.row button');
    for (var i = 0; i < bs.length; i++) if (!bs[i].classList.contains('ghost')) return bs[i];
    return null;
  }

  var CSS = '.sp-pick{margin:12px 0;padding:10px 0;border-top:1px solid #254050}' +
    '.sp-pick-h{display:block;color:#a2b8cc;font-size:11px;letter-spacing:.5px;margin-bottom:6px}' +
    '.sp-pick-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;min-height:44px;margin:4px 0;padding:8px 10px;border-radius:10px;border:1px solid #385464;background:#142433;color:#e8f2f8;font-weight:600}' +
    '.sp-pick-row[aria-pressed="true"]{border-color:#53d6ed;background:#10303b}' +
    '.sp-pick-tag{margin-left:auto;font-size:11px;font-weight:500;color:#a2b8cc}' +
    '.sp-pick-pw{margin-top:8px}.sp-pick-pw input{width:100%;min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid #385464;background:#0b1420;color:#e8f2f8;font-size:15px}' +
    '.sp-pick-btns{display:flex;gap:8px;margin-top:8px}.sp-pick-msg{font-size:12px;margin-top:6px;color:#a2b8cc}.sp-pick-msg.err{color:#ffd0a0}';

  (async function () {
    var info = await send({ type: 'SP_CONNECT_ACCOUNTS', id: id });
    if (!info || !Array.isArray(info.accounts) || info.accounts.length < 2) return;
    var host = await waitFor('.approval-content', 6000);
    if (!host) return;
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);

    var active = info.activeId;
    var chosen = active;
    var busy = false;
    var box = el('div', { 'class': 'sp-pick', role: 'group', 'aria-label': 'Connect with' });
    box.appendChild(el('span', { 'class': 'sp-pick-h' }, 'Connect with'));
    var list = el('div');
    box.appendChild(list);
    var panel = el('div', { 'class': 'sp-pick-pw' });
    panel.hidden = true;
    box.appendChild(panel);
    var anchor = host.querySelector('.acct');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor.nextSibling); else host.appendChild(box);

    function tagFor(a) {
      var t = a.kind === 'privkey' ? 'Imported key' : a.kind === 'seed' ? 'Own seed' : '';
      if (a.id === active) t = t ? t + ' \u00B7 open now' : 'Open now';
      return t;
    }
    function setMain(enabled) {
      var b = mainButton();
      if (!b) return;
      if (!enabled) { b.dataset.spPick = '1'; b.disabled = true; }
      else if (b.dataset.spPick) {
        // Give the button back only after approval.js's own short safety delay has passed.
        var wait = Math.max(0, 1200 - (Date.now() - started));
        setTimeout(function () { if (chosen === active && b.dataset.spPick) { delete b.dataset.spPick; b.disabled = false; } }, wait);
      }
    }
    function msg(text, err) {
      var m = panel.querySelector('.sp-pick-msg');
      if (!m) { m = el('div', { 'class': 'sp-pick-msg', role: 'status' }); panel.appendChild(m); }
      m.textContent = text || '';
      m.className = 'sp-pick-msg' + (err ? ' err' : '');
    }
    function nameOf(aid) { for (var i = 0; i < info.accounts.length; i++) if (info.accounts[i].id === aid) return info.accounts[i].name; return 'that account'; }

    async function doSwitch(pw) {
      if (busy) return;
      var api = acctApi();
      if (!api) { msg('Open the wallet and switch to ' + nameOf(chosen) + ' there, then connect again.', true); return; }
      busy = true;
      msg('Checking\u2026');
      var v = await send({ type: 'SP_CONNECT_VERIFY', id: id, accountId: chosen, password: pw });
      if (!v || !v.ok) { busy = false; msg((v && v.error) || 'Could not check the password.', true); return; }
      msg('Switching to ' + nameOf(chosen) + '\u2026');
      var ok = false;
      try { ok = await api.switchWith(chosen, pw); } catch (e) { ok = false; }
      pw = null;
      var inp = panel.querySelector('input'); if (inp) inp.value = '';
      if (!ok) { busy = false; msg('Could not switch accounts. Try again from the wallet.', true); return; }
      msg('Switched to ' + nameOf(chosen) + '. The request opens again for you to approve.');
      await send({ type: 'SP_CONNECT_REDO', id: id });
    }

    function renderPanel() {
      panel.innerHTML = '';
      if (chosen === active) { panel.hidden = true; setMain(true); return; }
      panel.hidden = false;
      setMain(false);
      panel.appendChild(el('div', { 'class': 'sp-pick-msg' }, 'Enter your password to switch to ' + nameOf(chosen) + '.'));
      var inp = el('input', { type: 'password', placeholder: 'Password', autocomplete: 'current-password', 'aria-label': 'Wallet password' });
      panel.appendChild(inp);
      var row = el('div', { 'class': 'sp-pick-btns' });
      var go = el('button', { type: 'button' }, 'Switch account');
      go.onclick = function () { if (inp.value) doSwitch(inp.value); else msg('Type your password first.', true); };
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
      var bio = bioPlugin();
      if (bio) {
        var bb = el('button', { type: 'button', 'class': 'ghost' }, 'Use ' + bioName());
        bb.onclick = function () {
          if (busy) return;
          Promise.resolve(bio.biometricUnlock()).then(function (res) {
            if (res && res.ok && typeof res.password === 'string') doSwitch(res.password);
            else msg(bioName() + ' is not set up here. Type your password instead.', true);
          }, function () { msg(bioName() + ' did not work. Type your password instead.', true); });
        };
        row.appendChild(bb);
      }
      row.appendChild(go);
      panel.appendChild(row);
      try { inp.focus(); } catch (e) {}
    }
    function renderList() {
      list.innerHTML = '';
      info.accounts.forEach(function (a) {
        var b = el('button', { type: 'button', 'class': 'sp-pick-row', 'aria-pressed': a.id === chosen ? 'true' : 'false' });
        b.appendChild(el('span', null, a.name));
        var t = tagFor(a);
        if (t) b.appendChild(el('span', { 'class': 'sp-pick-tag' }, t));
        b.onclick = function () { if (busy) return; chosen = a.id; renderList(); renderPanel(); };
        list.appendChild(b);
      });
    }
    renderList();
    renderPanel();
    // approval.js turns its approve button on after a short delay; keep it off
    // while another account is picked, so the open account can't be approved by mistake.
    setInterval(function () { if (chosen !== active) setMain(false); }, 200);
  })();
})();
