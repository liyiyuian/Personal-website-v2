// This site no longer uses a service worker. Browsers that installed the one an
// earlier build shipped (gatsby-plugin-offline) fetch this file when they check
// for updates: it clears that worker's caches, unregisters itself, and reloads
// open pages once so they come from the network.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map(key => caches.delete(key)));
      await self.registration.unregister();
      const windows = await self.clients.matchAll({ type: 'window' });
      windows.forEach(client => client.navigate(client.url));
    })(),
  );
});
