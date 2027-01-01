import React, { useEffect, useRef, useState } from 'react';
import { useCopy } from '../../hooks/useCopy';
import {
  activatePwaUpdate,
  getPendingPwaUpdate,
  isPwaUnavailable,
} from '../../utils/sw-registration';

export function PwaStatus() {
  const c = useCopy();
  const [update, setUpdate] = useState<ServiceWorkerRegistration | null>(() => getPendingPwaUpdate());
  const [failed, setFailed] = useState(() => isPwaUnavailable());
  const [activating, setActivating] = useState(false);
  const activatingRef = useRef(false);

  useEffect(() => {
    const found = (e: Event) => {
      setUpdate((e as CustomEvent<ServiceWorkerRegistration>).detail);
      setFailed(false);
      setActivating(false);
      activatingRef.current = false;
    };
    const error = () => setFailed(true);

    window.addEventListener('pwa-update', found);
    window.addEventListener('pwa-unavailable', error);

    const queued = getPendingPwaUpdate();
    if (queued) setUpdate(queued);
    else if (typeof navigator !== 'undefined' && navigator.serviceWorker?.getRegistration) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg?.waiting) setUpdate(reg);
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('pwa-update', found);
      window.removeEventListener('pwa-unavailable', error);
    };
  }, []);

  if (failed) {
    return (
      <p
        className="fixed top-20 inset-x-4 z-50 rounded-lg bg-amber-100 p-2.5 text-center text-sm font-medium text-amber-950 shadow-sm"
        role="status"
      >
        {c('pwa_download_failed')}
      </p>
    );
  }

  if (!update) return null;

  return (
    <button
      type="button"
      disabled={activating}
      className="fixed top-20 inset-x-4 z-50 rounded-lg border border-zinc-900/20 surface-accent p-2.5 text-center text-sm font-bold shadow-md disabled:opacity-70"
      onClick={() => {
        if (activatingRef.current) return;
        activatingRef.current = true;
        setActivating(true);
        if (!activatePwaUpdate(update)) {
          activatingRef.current = false;
          setActivating(false);
        }
      }}
    >
      {c('pwa_update_ready')}
    </button>
  );
}
