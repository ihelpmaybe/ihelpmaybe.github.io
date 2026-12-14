/**
 * Shared Pulse tip resolve — retired.
 * Donation tip jar removed from public faces. Kept as a no-op so old script tags do not 404.
 *
 *   const tip = await ihmbResolveDonate(); // null
 */
(function (global) {
  function ihmbResolveDonate() {
    return Promise.resolve(null);
  }

  global.ihmbResolveDonate = ihmbResolveDonate;
})(typeof window !== "undefined" ? window : globalThis);
