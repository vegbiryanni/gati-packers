// GitHub Pages gives HTML the same ten-minute cache lifetime as static assets.
// Revalidate only GATI page navigations. Leave images, models and other sites alone.
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!url.href.startsWith(self.registration.scope) || !/\/(index\.html)?$/.test(url.pathname)) return;
  event.respondWith(fetch(request, {cache: 'no-cache'}).catch(() =>
    fetch(request, {cache: 'force-cache'})
  ));
});
