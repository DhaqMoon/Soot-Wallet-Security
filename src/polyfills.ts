// This polyfill prevents libraries (like WalletConnect/Web3Modal) from throwing
// "Cannot set property fetch of #<Window> which has only a getter"
// when they try to polyfill fetch in an environment where it's read-only.

if (typeof window !== 'undefined') {
  const originalFetch = window.fetch;
  try {
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      enumerable: true,
      get: () => originalFetch,
      set: (newFetch) => {
        console.warn('Ignored attempt to overwrite window.fetch');
      }
    });
  } catch (e) {
    console.warn('Could not redefine window.fetch', e);
  }
}

export {};
