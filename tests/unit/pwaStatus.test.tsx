import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '../../contexts/LanguageContext';
import { PwaStatus } from '../../components/ui/PwaStatus';
import { setPwaStateForTest } from '../../utils/sw-registration';
import { safeStorage } from '../../utils/storage';
import { changeScope } from '../../utils/workspace';

function createMockRegistration() {
  const postMessage = vi.fn();
  const registration = {
    waiting: { postMessage },
  } as unknown as ServiceWorkerRegistration;
  return { registration, postMessage };
}

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  localStorage.clear();
  changeScope('guest');
  setPwaStateForTest(null, false);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  setPwaStateForTest(null, false);
  localStorage.clear();
  vi.restoreAllMocks();
});

test('renders queued update immediately on mount even when event fired earlier', async () => {
  const { registration, postMessage } = createMockRegistration();
  const addEventListener = vi.fn();
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { addEventListener, getRegistration: vi.fn().mockResolvedValue(undefined) },
  });

  setPwaStateForTest(registration, false);

  await act(async () => {
    root.render(
      <LanguageProvider>
        <PwaStatus />
      </LanguageProvider>
    );
  });

  const button = container.querySelector('button');
  expect(button).not.toBeNull();
  expect(button!.textContent).toContain('Update ready — save any open form, then tap to reload');

  await act(async () => {
    button!.click();
    button!.click(); // Duplicate click ignored while activating
  });
  expect(postMessage).toHaveBeenCalledTimes(1);
  expect(postMessage).toHaveBeenCalledWith('ACTIVATE_UPDATE');
});

test('responds to live pwa-update event after mount and renders localized French copy', async () => {
  safeStorage.setItem('language', 'fr');
  const { registration } = createMockRegistration();

  await act(async () => {
    root.render(
      <LanguageProvider>
        <PwaStatus />
      </LanguageProvider>
    );
  });

  expect(container.querySelector('button')).toBeNull();

  await act(async () => {
    window.dispatchEvent(new CustomEvent('pwa-update', { detail: registration }));
  });

  expect(container.querySelector('button')?.textContent).toContain(
    'Mise à jour prête — enregistrez vos saisies, puis appuyez pour recharger'
  );
});

test('renders Arabic localized error message when offline download fails before mount', async () => {
  safeStorage.setItem('language', 'ar');
  setPwaStateForTest(null, true);

  await act(async () => {
    root.render(
      <LanguageProvider>
        <PwaStatus />
      </LanguageProvider>
    );
  });

  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    'تعذر تنزيل التطبيق للعمل دون اتصال'
  );
});
