// Firebase Cloud Messaging Service Worker
// This file must be in the public directory to be accessible
// NOTE: Service workers cannot access environment variables, so Firebase config is hardcoded here.
// This config must match the Firebase project credentials used in apps/frontend/src/lib/firebase.ts
// Update this config if Firebase project credentials change.

console.log('[firebase-messaging-sw.js] Service worker script loaded');

importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Initialize Firebase in service worker
// Config matches: projectId=almalakya, matches frontend firebase.ts config
const firebaseConfig = {
  apiKey: 'AIzaSyDpLTOnpiDYWAVHSV6C1aUWmuEdoSi11v8',
  authDomain: 'almalakya.firebaseapp.com',
  projectId: 'almalakya',
  storageBucket: 'almalakya.firebasestorage.app',
  messagingSenderId: '476325051698',
  appId: '1:476325051698:web:982b4a14c66dab43492b2b',
};

let messaging;

try {
  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  console.log('[firebase-messaging-sw.js] ✅ Firebase initialized');

  // Retrieve an instance of Firebase Messaging
  messaging = firebase.messaging();
  console.log('[firebase-messaging-sw.js] ✅ Firebase Messaging initialized');
} catch (error) {
  console.error('[firebase-messaging-sw.js] ❌ Error initializing Firebase:', error);
}

// Handle background messages
if (messaging) {
  messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] 📨 Received background message:', payload);

  const notificationTitle = payload.notification?.title || 'إشعار جديد';
  const notificationBody = payload.notification?.body || '';
  
  const notificationOptions = {
    body: notificationBody,
    icon: payload.notification?.icon || '/icon-192x192.png',
    badge: '/icon-192x192.png',
    data: payload.data || {},
    tag: payload.data?.expenseId || `fcm-${Date.now()}`,
    requireInteraction: false, // Changed to false so notifications don't require user interaction
    silent: false,
    vibrate: [200, 100, 200],
    timestamp: Date.now(),
  };

  console.log('[firebase-messaging-sw.js] Showing notification:', notificationTitle);

  // Show notification
  self.registration.showNotification(notificationTitle, notificationOptions)
    .then(() => {
      console.log('[firebase-messaging-sw.js] ✅ Notification displayed successfully');
    })
    .catch((error) => {
      console.error('[firebase-messaging-sw.js] ❌ Error showing notification:', error);
    });

  // Send message to all clients for NotificationPanel
  self.clients.matchAll({ includeUncontrolled: true, type: 'window' })
    .then((clients) => {
      console.log('[firebase-messaging-sw.js] Sending message to', clients.length, 'clients');
      clients.forEach((client) => {
        client.postMessage({
          type: 'FCM_MESSAGE',
          payload: payload,
        });
      });
    })
    .catch((error) => {
      console.error('[firebase-messaging-sw.js] Error sending message to clients:', error);
    });
  });
} else {
  console.error('[firebase-messaging-sw.js] ❌ Messaging not initialized, cannot handle background messages');
}

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] 🔔 Notification click received:', event.notification.data);

  event.notification.close();

  // Get URL from notification data or use default
  const urlToOpen = event.notification.data?.url || '/collectors?tab=expenses';
  console.log('[firebase-messaging-sw.js] Opening URL:', urlToOpen);

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        console.log('[firebase-messaging-sw.js] Found', clientList.length, 'open clients');
        
        // Check if there's already a window/tab open
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          // Check if client URL matches our domain
          if (client.url && client.url.startsWith(self.location.origin)) {
            console.log('[firebase-messaging-sw.js] Focusing existing client:', client.url);
            // Focus and navigate existing client
            if ('focus' in client) {
              client.focus();
              // Send navigation message to client
              client.postMessage({
                type: 'NAVIGATE',
                url: urlToOpen,
              });
              return;
            }
          }
        }
        
        // If no matching client found, open a new window/tab
        console.log('[firebase-messaging-sw.js] Opening new window:', urlToOpen);
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
      .catch((error) => {
        console.error('[firebase-messaging-sw.js] ❌ Error handling notification click:', error);
      })
  );
});

