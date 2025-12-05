'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Only register service worker in production
    // In development, next-pwa is disabled and sw.js doesn't exist
    if (process.env.NODE_ENV === 'development') {
      return;
    }

    // Register service worker
    const registerServiceWorker = async () => {
      try {
        // Check if sw.js exists before trying to register
        const response = await fetch('/sw.js', { method: 'HEAD' });
        if (!response.ok) {
          console.warn('[ServiceWorker] sw.js not found (404), skipping registration. FCM will use firebase-messaging-sw.js instead.');
          return;
        }

        // Check if there's already a service worker registered
        const existingRegistrations = await navigator.serviceWorker.getRegistrations();
        const hasSwJs = existingRegistrations.some(
          reg => reg.active?.scriptURL?.includes('/sw.js')
        );

        if (hasSwJs) {
          console.log('[ServiceWorker] sw.js already registered');
          return;
        }

        // Register sw.js from next-pwa
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('[ServiceWorker] Registered successfully:', {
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
      } catch (error) {
        // Handle 404 gracefully - sw.js might not be generated in some builds
        if (error instanceof Error && (error.message.includes('404') || error.message.includes('Failed to fetch'))) {
          console.warn('[ServiceWorker] sw.js not available, FCM will use firebase-messaging-sw.js instead:', error.message);
        } else {
          console.error('[ServiceWorker] Registration failed:', error);
        }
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

