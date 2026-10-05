/**
 * cdp.mjs — minimal Chrome DevTools Protocol client for the Android WebView.
 *
 * Playwright's connectOverCDP() refuses Android WebView (browser-level commands
 * like Browser.setDownloadBehavior are unsupported), so we speak CDP directly
 * over the page target WebSocket.
 */
import http from 'node:http';
import WebSocket from 'ws';

export function listTargets(port = 9222) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

export class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.listeners = [];
    ws.on('message', (buf) => { let m; try { m = JSON.parse(buf.toString()); } catch (e) { return; } this._onMsg(m); });
    ws.on('close', () => { for (const p of this.pending.values()) p.reject(new Error('cdp closed')); this.pending.clear(); });
  }

  static async connect(wsUrl) {
    const ws = new WebSocket(wsUrl, { perMessageDeflate: false, maxPayload: 256 * 1024 * 1024 });
    await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });
    return new CDP(ws);
  }

  _onMsg(m) {
    if (m.id && this.pending.has(m.id)) {
      const { resolve, reject } = this.pending.get(m.id);
      this.pending.delete(m.id);
      if (m.error) reject(new Error('CDP error: ' + JSON.stringify(m.error)));
      else resolve(m.result);
      return;
    }
    if (m.method) this.listeners.forEach((l) => { try { l(m); } catch (e) {} });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      try { this.ws.send(JSON.stringify({ id, method, params })); }
      catch (e) { this.pending.delete(id); reject(e); }
    });
  }

  on(fn) { this.listeners.push(fn); }
  close() { try { this.ws.close(); } catch (e) {} }
}

export async function evalJS(cdp, expression, { awaitPromise = true } = {}) {
  const r = await cdp.send('Runtime.evaluate', {
    expression, awaitPromise, returnByValue: true, userGesture: true,
  });
  if (r.exceptionDetails) {
    throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails).slice(0, 500));
  }
  return r.result ? r.result.value : undefined;
}

export async function capture(cdp) {
  const r = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  return Buffer.from(r.data, 'base64');
}
