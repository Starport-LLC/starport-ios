/**
 * prepare-www.mjs — assembles the Capacitor web layer (www/) from the existing
 * built Starport extension (../starport-extension/dist), injecting the mobile
 * chrome.* shim as index.html.
 *
 * Source of truth for the wallet UI/JS/WASM stays in starport-extension; this
 * script only COPIES it (never modifies the extension source) and adds the
 * mobile bootstrap files.
 */
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const root = path.resolve(here, '..');
const EXT = path.resolve(root, '..', 'starport-extension');
const DIST = path.join(EXT, 'dist');
const WWW = path.join(root, 'www');

if (!existsSync(DIST)) {
  console.error(`Missing extension build at ${DIST}.`);
  console.error('Build it first:  (cd ../starport-extension && npm run build)');
  process.exit(1);
}

// --- 1. fresh www/, full copy of the extension dist -------------------------
rmSync(WWW, { recursive: true, force: true });
mkdirSync(WWW, { recursive: true });
cpSync(DIST, WWW, { recursive: true });

const manifest = JSON.parse(readFileSync(path.join(DIST, 'manifest.json'), 'utf8'));

// --- 2. mobile-only assets: shim + security layer + overrides ---------------
cpSync(path.join(here, 'shim.js'), path.join(WWW, 'starport-mobile-shim.js'));
cpSync(path.join(here, 'security.js'), path.join(WWW, 'starport-mobile-security.js'));

const mobileCss = `/* Starport mobile overrides (added by prepare-www.mjs) */
html, body { width: 100% !important; max-width: 100% !important; }
body {
  padding-top: calc(16px + env(safe-area-inset-top)) !important;
  padding-bottom: calc(16px + env(safe-area-inset-bottom)) !important;
  padding-left: calc(16px + env(safe-area-inset-left)) !important;
  padding-right: calc(16px + env(safe-area-inset-right)) !important;
  box-sizing: border-box;
  -webkit-text-size-adjust: 100%;
}
/* the popup was a 360px-wide panel; on a phone we own the full viewport */
img, video, canvas { max-width: 100%; }
`;
writeFileSync(path.join(WWW, 'mobile.css'), mobileCss);

// --- 3. index.html from popup.html ------------------------------------------
let html = readFileSync(path.join(WWW, 'popup.html'), 'utf8');

html = html.replace(
  '<meta name="viewport" content="width=device-width,initial-scale=1" />',
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no" />',
);
html = html.replace('</head>', '<link rel="stylesheet" href="mobile.css" /></head>');

const manifestScript = `<script>window.__STARPORT_MANIFEST__ = ${JSON.stringify(manifest)};</script>`;
html = html.replace(
  '<script src="popup.js"></script>',
  `${manifestScript}\n  <script src="starport-mobile-shim.js"></script>\n  <script src="starport-mobile-security.js"></script>\n  <script src="popup.js"></script>`,
);

writeFileSync(path.join(WWW, 'index.html'), html);

// --- 4. sanity: the pieces we depend on are present -------------------------
const required = ['index.html', 'popup.js', 'brandMotion.js', 'walletCinema.js', 'starport-mobile-shim.js', 'starport-mobile-security.js', 'wallet-core.wasm', 'cardano_serialization_lib_bg.wasm', 'orbital.css', 'assets/starport-mark.svg'];
const missing = required.filter((f) => !existsSync(path.join(WWW, f)));
if (missing.length) {
  console.error('prepare-www: missing required files:', missing.join(', '));
  process.exit(1);
}

console.log(`prepare-www: www/ assembled from ${DIST}`);
console.log(`  manifest version: ${manifest.version} (${manifest.version_name || 'n/a'})`);
console.log(`  index.html = popup.html + chrome shim + mobile.css`);
