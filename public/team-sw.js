/* public/team-sw.js (added 2026-12-03)
   Small service worker for the staff page /team. It only shows the
   "break is over" notification (Android Chrome needs a service worker to
   show notifications) and brings the /team page back when the notification
   is tapped. It does not cache anything and does not touch page requests. */

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.indexOf('/team') !== -1 && 'focus' in c) return c.focus()
      }
      return self.clients.openWindow ? self.clients.openWindow('/team') : undefined
    })
  )
})
