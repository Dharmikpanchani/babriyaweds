// Firebase Messaging Service Worker for Babariya Wedding PWA
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB0KuXKqSoPoKra5wwKR4JXlnbAXOlu_gI",
  authDomain: "reactform-31997.firebaseapp.com",
  databaseURL: "https://reactform-31997-default-rtdb.firebaseio.com",
  projectId: "reactform-31997",
  storageBucket: "reactform-31997.firebasestorage.app",
  messagingSenderId: "150237419144",
  appId: "1:150237419144:web:0601ed8d57cbf16c9b713d",
  measurementId: "G-NRZ5NEM19L"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || '॥ શુભ લગ્ન વધામણાં ॥';
  const body = payload.notification?.body || payload.data?.body || 'બાબરીયા પરિવાર શુભ વિવાહ ઉત્સવ';
  const icon = payload.notification?.image || payload.data?.icon || 'https://dharmikpanchani.github.io/babriyaweds/icon-192.png';

  const notificationOptions = {
    body: body,
    icon: icon,
    badge: 'https://dharmikpanchani.github.io/babriyaweds/badge-96.png',
    image: payload.notification?.image,
    data: payload.data || { url: './index.html' },
    vibrate: [200, 100, 200],
    tag: payload.tag || 'wedding-countdown',
    renotify: true,
    requireInteraction: true,
  };

  self.registration.showNotification(title, notificationOptions);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('./index.html');
      }
    })
  );
});

