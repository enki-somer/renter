'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Simplified: Let Firebase SDK handle firebase-messaging-sw.js registration
    // This component only monitors existing service workers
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
    };

    // Wait for page load before monitoring
    if (document.readyState === 'complete') {
      monitorServiceWorker();
    } else {
      window.addEventListener('load', monitorServiceWorker);
    }

    return () => {
      window.removeEventListener('load', monitorServiceWorker);
    };
  }, []);

  return null;
}

