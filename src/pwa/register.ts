/**
 * Service worker registration with an explicit update prompt.
 * The new worker never activates silently: the UI asks the user first,
 * so an update cannot swap files in the middle of reading.
 */
let updateRequested = false;

export function registerServiceWorker(onUpdateReady: () => void): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

  void navigator.serviceWorker
    .register('./sw.js')
    .then((registration) => {
      if (registration.waiting) onUpdateReady();
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        installing?.addEventListener('statechange', () => {
          // Only prompt when an old worker is already controlling the page.
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            onUpdateReady();
          }
        });
      });
    })
    .catch(() => undefined);

  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // The first install also fires this (clients.claim): do not reload for it.
    if (!updateRequested || reloading) return;
    reloading = true;
    window.location.reload();
  });
}

/** Called from the update toast: lets the waiting worker take over. */
export function applyServiceWorkerUpdate(): void {
  updateRequested = true;
  void navigator.serviceWorker.getRegistration().then((registration) => {
    registration?.waiting?.postMessage({ type: 'SKIP_WAITING' });
  });
}
