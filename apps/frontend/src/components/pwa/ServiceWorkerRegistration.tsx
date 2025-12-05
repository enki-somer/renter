'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Register Firebase Messaging Service Worker
    const registerFirebaseMessagingSW = async () => {
      try {
        // First, unregister any existing service workers to avoid conflicts
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
          if (registration.active?.scriptURL.includes('firebase-messaging-sw')) {
            console.log('[FCM ServiceWorker] Found existing Firebase SW, updating...');
            await registration.update();
          }
        }

        // Register the Firebase messaging service worker
        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
          scope: '/',
          updateViaCache: 'none'
        });
        
        console.log('[FCM ServiceWorker] Firebase messaging service worker registered:', {
          scope: registration.scope,
          active: !!registration.active,
          installing: !!registration.installing,
          waiting: !!registration.waiting
        });

        // Wait for service worker to become active
        if (registration.installing) {
          console.log('[FCM ServiceWorker] Service worker installing...');
          registration.installing.addEventListener('statechange', (e: Event) => {
            const target = e.target as ServiceWorker;
            console.log('[FCM ServiceWorker] State changed:', target.state);
            if (target.state === 'activated') {
              console.log('[FCM ServiceWorker] Service worker activated!');
            }
          });
        } else if (registration.waiting) {
          console.log('[FCM ServiceWorker] Service worker waiting...');
          // Skip waiting to activate immediately
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        } else if (registration.active) {
          console.log('[FCM ServiceWorker] Service worker already active!');
        }

        // Ensure the service worker is ready
        await navigator.serviceWorker.ready;
        console.log('[FCM ServiceWorker] Service worker ready for use');

        return registration;
      } catch (error) {
        console.error('[FCM ServiceWorker] Registration failed:', error);
      }
    };

    // Monitor existing service workers
    const monitorServiceWorker = () => {
      // Check if service worker is already controlling the page
      if (navigator.serviceWorker.controller) {
        console.log('[ServiceWorker] Service worker is controlling the page:', {
          scriptURL: navigator.serviceWorker.controller.scriptURL
        });
      }

      // Listen for service worker controller changes
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[ServiceWorker] Service worker controller changed');
        if (navigator.serviceWorker.controller) {
          console.log('[ServiceWorker] New controller:', {
            scriptURL: navigator.serviceWorker.controller.scriptURL
          });
        }
      });

      // Register Firebase messaging service worker immediately
      registerFirebaseMessagingSW();
    };

    // Register as early as possible - don't wait for load event
    monitorServiceWorker();

    return () => {
      // Cleanup if needed
    };
  }, []);

  return null;
}

