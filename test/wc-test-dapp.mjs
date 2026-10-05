/**
 * wc-test-dapp.mjs — a MINIMAL WalletConnect dApp, for exercising the wallet's
 * WalletConnect flow end-to-end over the real relay.
 *
 * It is the dApp side of the session: it prints a `wc:` pairing URI (paste it
 * into the wallet's "Connect dApp" sheet), proposes an eip155 session, then
 * sends a `personal_sign` request and prints the signature.
 *
 *   WC_PROJECT_ID=<your reown projectId> node test/wc-test-dapp.mjs
 *
 * NOTE: a real relay round-trip needs a WalletConnect/Reown projectId
 * (https://cloud.reown.com). The wallet-side verification
 * (test/wc-emulator-verify.mjs + test/wc-harness.mjs) exercises the full
 * request→approve→sign→reject→lock pipeline WITHOUT the relay by driving the
 * wallet's own WC event handlers. This harness is the relay-using companion.
 */
import SignClient from '@walletconnect/sign-client';

const PROJECT_ID = process.env.WC_PROJECT_ID;
if (!PROJECT_ID) {
  console.error('Set WC_PROJECT_ID (from https://cloud.reown.com) to run the relay test.');
  process.exit(1);
}

const metadata = { name: 'Starport WC Test dApp', description: 'Minimal test dApp', url: 'https://test.starport.mobile', icons: [] };

const signClient = await SignClient.init({ projectId: PROJECT_ID, metadata });

signClient.on('session_request', async (event) => {
  const { topic, id, params } = event;
  console.log('[dApp] session_request:', params.request.method, params.chainId);
  if (params.request.method === 'personal_sign') {
    const message = params.request.params?.[0];
    // echo the signature back is the dApp's job to verify; here we just print it
    try {
      const result = await signClient.request({ topic, chainId: params.chainId, request: params.request });
      console.log('[dApp] signature:', result);
      process.exit(0);
    } catch (e) { console.error('[dApp] request failed:', e.message); process.exit(1); }
  }
});

const { uri, approval } = await signClient.connect({
  requiredNamespaces: {
    eip155: { chains: ['eip155:1'], methods: ['personal_sign'], events: ['accountsChanged', 'chainChanged'] },
  },
});

console.log('\n=== WalletConnect pairing URI (paste into the wallet) ===\n');
console.log(uri);
console.log('\nWaiting for the wallet to approve the session…\n');

const session = await approval();
console.log('[dApp] session approved. topic:', session.topic);
const account = session.namespaces.eip155.accounts[0];
console.log('[dApp] account:', account);

const msg = '0x' + Buffer.from('hello from the WC test dApp', 'utf8').toString('hex');
console.log('[dApp] sending personal_sign…');
const sig = await signClient.request({
  topic: session.topic,
  chainId: 'eip155:1',
  request: { method: 'personal_sign', params: [msg, account.split(':').pop()] },
});
console.log('[dApp] personal_sign result:', sig);
process.exit(0);
