import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The offline cache only works over http(s). The Windows app and a double-clicked dist/index.html load from file://.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // When a new version takes over from an old one, reload once so the page runs the new code, not the cached copy.
  // Not on the very first visit: there is no old version to replace, and nothing to reload for.
  // At most once per tab: if the CDN briefly serves old and new sw.js by turns, every check would swap the
  // worker again, and an unguarded reload would loop forever (the page flickers).
  const hadOld = !!navigator.serviceWorker.controller;
  const KEY = 'good-time:sw-reloaded';
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadOld) return;
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, '1');
    } catch {
      return; // No storage, no way to know we already reloaded: don't risk a loop.
    }
    location.reload();
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', { scope: './' }));
}
