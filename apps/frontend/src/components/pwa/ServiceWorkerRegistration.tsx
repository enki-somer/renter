'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Register service worker
    const registerServiceWorker = async () => {
      try {
        // Check existing registrations first
        const existingRegistrations = await navigator.serviceWorker.getRegistrations();
        
        // Check if firebase-messaging-sw.js is already registered
        const hasFirebaseSw = existingRegistrations.some(
          reg => reg.active?.scriptURL?.includes('firebase-messaging-sw.js')
        );

        if (hasFirebaseSw) {
          console.log('[ServiceWorker] firebase-messaging-sw.js already registered');
          return;
        }

        // In production, try to register sw.js from next-pwa first (if it exists)
        // But don't fail if it doesn't exist - firebase-messaging-sw.js will be registered by useFCM
        if (process.env.NODE_ENV === 'production') {
          try {
            // Use try-catch instead of HEAD request to avoid 404 errors in console
            const registration = await navigator.serviceWorker.register('/sw.js');
            console.log('[ServiceWorker] Registered sw.js successfully:', {
              scope: registration.scope,
              origin: window.location.origin
            });
            
            // Check for updates
            registration.addEventListener('updatefound', () => {
              const newWorker = registration.installing;
              if (newWorker) {
                newWorker.addEventListener('statechange', () => {
                  if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    console.log('[ServiceWorker] New service worker available. Refresh to update.');
                  }
                });
              }
            });
            return; // Successfully registered sw.js, exit
          } catch (error) {
            // sw.js doesn't exist or failed to register - this is OK
            // firebase-messaging-sw.js will be registered by useFCM hook
            console.log('[ServiceWorker] sw.js not available, FCM will register firebase-messaging-sw.js');
          }
        }
        // In development, don't register sw.js (next-pwa is disabled)
        // firebase-messaging-sw.js will be registered by useFCM hook
      } catch (error) {
        // Handle errors gracefully
        console.warn('[ServiceWorker] Registration check completed, FCM will handle service worker registration:', error);
      }
    };

    // Wait for page load before registering
    if (document.readyState === 'complete') {
      registerServiceWorker();
    } else {
      window.addEventListener('load', registerServiceWorker);
    }

    // Check if service worker is already controlling the page
    if (navigator.serviceWorker.controller) {
      console.log('[ServiceWorker] Service worker is controlling the page');
    }

    // Listen for service worker controller changes
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('[ServiceWorker] Service worker controller changed');
    });

    return () => {
      window.removeEventListener('load', registerServiceWorker);
    };
  }, []);

  return null;
}

