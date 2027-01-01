import { Capacitor } from '@capacitor/core';

const UPDATE_CHECK_INTERVAL_MS = 60_000;

let pendingUpdate: ServiceWorkerRegistration | null = null;
let unavailable = false;
let lastUpdateCheckAt = 0;

export function getPendingPwaUpdate(): ServiceWorkerRegistration | null {
  return pendingUpdate;
}

export function isPwaUnavailable(): boolean {
  return unavailable;
}

/** Test-only helper to simulate a waiting service worker queued before React mounts. */
export function setPwaStateForTest(nextUpdate: ServiceWorkerRegistration | null, nextUnavailable = false) {
  pendingUpdate = nextUpdate;
  unavailable = nextUnavailable;
}

function announceUpdate(registration: ServiceWorkerRegistration) {
  pendingUpdate = registration;
  unavailable = false;
  window.dispatchEvent(new CustomEvent('pwa-update', { detail: registration }));
}

function announceUnavailable() {
  unavailable = true;
  window.dispatchEvent(new Event('pwa-unavailable'));
}

export function activatePwaUpdate(registration?: ServiceWorkerRegistration | null) {
  const target = registration ?? pendingUpdate;
  if (!target?.waiting || !('serviceWorker' in navigator)) return false;
  navigator.serviceWorker.addEventListener(
    'controllerchange',
    () => {
      pendingUpdate = null;
      window.location.reload();
    },
    { once: true }
  );
  target.waiting.postMessage('ACTIVATE_UPDATE');
  return true;
}

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || Capacitor.isNativePlatform()) return;
  if (!import.meta.env.PROD) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    for (const r of registrations) {
      const worker = r.active || r.waiting || r.installing;
      if (worker && new URL(worker.scriptURL).pathname === '/sw.js') await r.unregister();
    }
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    lastUpdateCheckAt = Date.now();
    if (registration.waiting) announceUpdate(registration);

    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          announceUpdate(registration);
        }
        if (worker.state === 'redundant' && !registration.active) {
          announceUnavailable();
        }
      });
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      pendingUpdate = null;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastUpdateCheckAt < UPDATE_CHECK_INTERVAL_MS) return;
      lastUpdateCheckAt = now;
      registration.update().catch(() => {});
    });

    await navigator.serviceWorker.ready;
    window.dispatchEvent(new Event('pwa-ready'));
  } catch {
    announceUnavailable();
  }
}
