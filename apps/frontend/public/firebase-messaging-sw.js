// Firebase Messaging Service Worker

// Import Firebase scripts
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

// Skip waiting to activate immediately
self.addEventListener('install', (event) => {
  console.log('[firebase-messaging-sw.js] Service worker installing...');
  self.skipWaiting();
});

// Claim clients immediately
self.addEventListener('activate', (event) => {
  console.log('[firebase-messaging-sw.js] Service worker activating...');
  event.waitUntil(self.clients.claim());
});

// Handle skip waiting message
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Initialize Firebase in the service worker
firebase.initializeApp({
  apiKey: "AIzaSyDpLTOnpiDYWAVHSV6C1aUWmuEdoSi11v8",
  authDomain: "almalakya.firebaseapp.com",
  projectId: "almalakya",
  storageBucket: "almalakya.firebasestorage.app",
  messagingSenderId: "476325051698",
  appId: "1:476325051698:web:982b4a14c66dab43492b2b"
});

// Retrieve an instance of Firebase Messaging
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message', payload);

  const notificationTitle = payload.notification?.title_ar || payload.notification?.title || 'إشعار جديد';
  const notificationOptions = {
    body: payload.notification?.body_ar || payload.notification?.body || '',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: payload.data?.type || 'notification',
    data: payload.data,
    requireInteraction: true,
    vibrate: [200, 100, 200],
    dir: 'rtl',
    lang: 'ar',
    actions: [
      {
        action: 'open',
        title: 'فتح'
      },
      {
        action: 'close',
        title: 'إغلاق'
      }
    ]
  };

  console.log('[firebase-messaging-sw.js] Showing notification:', notificationTitle);
  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification clicked', event);

  event.notification.close();

  if (event.action === 'close') {
    return;
  }

  // Handle navigation based on notification type
  const data = event.notification.data || {};
  let urlToOpen = '/';

  switch (data.type) {
    case 'expense_created':
    case 'expense_approved':
    case 'expense_rejected':
      // Navigate to collector expenses page
      if (data.expense_id) {
        urlToOpen = '/collector?tab=expenses';
      }
      break;
    
    case 'payment_collected':
      // Navigate to owner dashboard or collector dashboard
      if (data.building_id) {
        urlToOpen = '/owner';
      } else {
        urlToOpen = '/collector';
      }
      break;
    
    case 'insurance_deposited':
      // Navigate to owner insurance page
      if (data.building_id) {
        urlToOpen = '/owner';
      }
      break;
    
    case 'lease_created':
      // Navigate to owner dashboard
      if (data.building_id) {
        urlToOpen = '/owner';
      }
      break;
    
    default:
      urlToOpen = '/';
  }

  // Open URL in new window or focus existing window
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if there's already a window open
      for (const client of clientList) {
        if (client.url.includes(self.registration.scope) && 'focus' in client) {
          return client.focus().then(() => {
            client.postMessage({
              type: 'NOTIFICATION_CLICKED',
              data: data,
              url: urlToOpen
            });
            return client;
          });
        }
      }
      
      // If no window is open, open a new one
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

