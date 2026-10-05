export function shimUrl() { return new URL('../../../../../webzjs_wallet.js', import.meta.url).href; }
export function workerUrl() { return new URL('./web_worker_module.bundler.js', import.meta.url).href; }
export function startWorker() {
  return new Worker(workerUrl(), {type:'module', name:'starport-zcash'});
}
