// Progressive Web App (PWA) Controller for Babariya Wedding Invitation
(function () {
  'use strict';

  // 1. Service Worker Management (Dev bypass + production auto-purge)
  if ('serviceWorker' in navigator) {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      // Unregister any active service worker during local development and clear all caches so changes reflect instantly
      navigator.serviceWorker.getRegistrations().then(function (registrations) {
        for (var i = 0; i < registrations.length; i++) {
          registrations[i].unregister();
        }
      });
      if ('caches' in window) {
        caches.keys().then(function (names) {
          names.forEach(function (name) {
            caches.delete(name);
          });
        });
      }
    } else {
      window.addEventListener('load', function () {
        navigator.serviceWorker
          .register('./sw.js')
          .then(function (reg) {
            reg.update();
          })
          .catch(function () {});
      });
    }
  }

  // Install prompt popup removed per user request (Service Worker caching remains active).
})();
