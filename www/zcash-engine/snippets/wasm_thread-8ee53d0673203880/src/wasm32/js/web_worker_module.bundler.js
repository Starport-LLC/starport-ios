import init, { wasm_thread_entry_point } from '../../../../../webzjs_wallet.js';
self.onmessage = async event => {
  const [module, memory, work] = event.data;
  try {
    await init({module_or_path:module, memory});
    wasm_thread_entry_point(work);
  } catch (error) {
    // Surface an initialization failure to the parent rather than hanging silently.
    setTimeout(() => { throw error; });
  }
};
