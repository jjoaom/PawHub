importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey:            "AIzaSyDmGWI5dKPfnDUdPpSq8bdHYjRvP8_eGFk",
  authDomain:        "resgatocao-6d9b2.firebaseapp.com",
  projectId:         "resgatocao-6d9b2",
  storageBucket:     "resgatocao-6d9b2.firebasestorage.app",
  messagingSenderId: "715718040980",
  appId:             "1:715718040980:web:fea2cf30c7e4749fd98381"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const titulo = payload.data?.title ?? payload.notification?.title ?? 'Nova notificação';
  const corpo  = payload.data?.body  ?? payload.notification?.body  ?? '';

  self.registration.showNotification(titulo, {
    body:     corpo,
    icon:     '/logos/logo1.png',
    badge:    '/logos/logo1.png',
    image:    '/logos/logo1.png',
    vibrate:  [200, 100, 200],
    tag:      'petcare-notificacao',
    renotify: true,
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow('/');
    })
  );
});
