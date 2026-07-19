/* Service worker de Vistas: notificaciones push. */

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data?.text() }
  }

  event.waitUntil(
    self.registration.showNotification(data.title ?? 'Vistas', {
      body: data.body ?? '¿Hoy practicas?',
      icon: '/icons/vistas-icon-256.png',
      badge: '/icons/vistas-icon-256.png',
      lang: 'es',
      data: { url: data.url ?? '/' },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url ?? '/'
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windows) => {
        for (const win of windows) {
          if ('focus' in win) {
            win.navigate(url)
            return win.focus()
          }
        }
        return self.clients.openWindow(url)
      })
  )
})
