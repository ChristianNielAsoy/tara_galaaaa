// Web Push handler — imported into Workbox's generated service worker via
// `extendPWAGenerateSWOptions.importScripts` in quasar.config.js.
//
// Server (supabase/functions/send_push) posts a web-push-encrypted JSON
// payload shaped like:
//   { title, body, url?, tag? }
// We render a system notification and, on click, focus / open the matching
// app URL. Deep-link lives in `data.url`.

/* global self, clients */

self.addEventListener('push', event => {
  let payload = {}
  try {
    payload = event.data ? event.data.json() : {}
  } catch (e) {
    payload = { title: 'Gala', body: event.data ? event.data.text() : '' }
  }

  const title = payload.title || 'Gala'
  const body = payload.body || ''
  const url = payload.url || '/'
  const tag = payload.tag || undefined

  const options = {
    body,
    icon: '/icons/favicon-128x128.png',
    badge: '/icons/favicon-96x96.png',
    tag,
    data: { url },
    renotify: Boolean(tag)
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const targetUrl =
    (event.notification.data && event.notification.data.url) || '/'

  event.waitUntil(
    (async () => {
      const allClients = await clients.matchAll({
        type: 'window',
        includeUncontrolled: true
      })
      for (const client of allClients) {
        // Same-origin window already open — focus it and send a message so the
        // SPA can navigate without a full reload.
        try {
          const u = new URL(client.url)
          if (u.origin === self.location.origin) {
            client.postMessage({ type: 'push-navigate', url: targetUrl })
            return client.focus()
          }
        } catch {
          // malformed url; ignore
        }
      }
      return clients.openWindow(targetUrl)
    })()
  )
})
