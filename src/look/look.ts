import { useSyncExternalStore } from 'react';

// Page look: light or dark. The sampler (3D unit and demo panel) is the same
// dark-metal unit in both; only the page around it and the 3D lighting change.
// The active look is the data-look attribute on <html>. An inline script in
// index.html sets it before first paint (?look=, else the last pick, else the
// system setting), so there is no flash of the wrong look.

export type Look = 'light' | 'dark';
export const LOOKS: readonly { id: Look; name: string }[] = [
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
];
const STORAGE_KEY = 'sinter.look';
const listeners = new Set<() => void>();

export const currentLook = (): Look => (document.documentElement.dataset.look === 'dark' ? 'dark' : 'light');

export function setLook(look: Look): void {
  if (look === currentLook()) return;
  document.documentElement.dataset.look = look;
  try {
    localStorage.setItem(STORAGE_KEY, look);
  } catch {
    // private mode: the pick lasts for this page only
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLook(): Look {
  return useSyncExternalStore(subscribe, currentLook);
}
