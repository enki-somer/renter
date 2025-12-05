
'use client';

import { useEffect } from 'react';
import { useFCM } from '../../hooks/useFCM';
import { useAuth } from '../../hooks/useAuth';

export default function FCMProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { isSupported, permission, requestPermission, registerToken, unregisterToken } = useFCM();

  // Handle logout cleanup - separate effect to ensure it always runs when user logs out
  useEffect(() => {
    // If user logs out, unregister token
    if (!user || !isAuthenticated) {
      console.log('[FCM Provider] User logged out, unregistering FCM token...');
      unregisterToken();
    }
  }, [user, isAuthenticated, unregisterToken]);

  // Initialize FCM for all authenticated users (admin, collector, owner)
  useEffect(() => {
    // Early return for unauthenticated users
    if (!user || !isAuthenticated) {
      console.log('[FCM Provider] Skipping initialization - no user or not authenticated:', {
        hasUser: !!user,
        isAuthenticated,
      });
      return;
    }

    if (!isSupported) {
      console.warn('[FCM Provider] FCM not supported in this browser');
      return;
    }

    console.log('[FCM Provider] Initializing FCM for user:', user.id, 'Permission:', permission, 'isSupported:', isSupported);

    // Clear stored denial if permission is back to default (user might have reset browser settings)
    if (permission === 'default') {
      const storedPermissionDenied = localStorage.getItem('fcm_permission_denied');
      if (storedPermissionDenied) {
        console.log('[FCM Provider] Permission reset to default, clearing stored denial');
        localStorage.removeItem('fcm_permission_denied');
      }
    }
    
    if (permission === 'granted') {
      console.log('[FCM Provider] Permission already granted');
    }

    // Request permission and register token
    const initializeFCM = async () => {
      try {
        console.log('[FCM Provider] Starting FCM initialization, permission:', permission);

        // Ensure service worker is ready before initializing FCM
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
          try {
            // Check if any service worker is registered
            const registrations = await navigator.serviceWorker.getRegistrations();
            const hasServiceWorker = registrations.length > 0;

            if (hasServiceWorker) {
              // Wait for service worker to be ready (with timeout)
              await Promise.race([
                navigator.serviceWorker.ready,
                new Promise((_, reject) => 
                  setTimeout(() => reject(new Error('Service worker timeout')), 10000)
                )
              ]);
              console.log('[FCM Provider] Service worker is ready:', {
                registrations: registrations.length,
                origin: window.location.origin
              });
            } else {
              console.log('[FCM Provider] No service worker registered yet, FCM will register firebase-messaging-sw.js');
              // Give a moment for ServiceWorkerRegistration component to potentially register sw.js
              await new Promise(resolve => setTimeout(resolve, 2000));
              
              // Check again after delay
              const delayedRegistrations = await navigator.serviceWorker.getRegistrations();
              if (delayedRegistrations.length > 0) {
                await navigator.serviceWorker.ready;
                console.log('[FCM Provider] Service worker became ready after delay');
              } else {
                console.log('[FCM Provider] No service worker found, FCM will register its own');
              }
            }
          } catch (swError) {
            console.warn('[FCM Provider] Service worker check failed, but proceeding:', swError);
            // Continue anyway - useFCM hook will handle service worker registration
          }
        }

        // Only auto-request if permission is granted
        // For default/denied, user must click the button
        if (permission === 'default') {
          console.log('[FCM Provider] Permission is default - waiting for user to click button');
          return;
        } else if (permission === 'granted') {
          // Permission already granted, just register token
          console.log('[FCM Provider] Permission granted, registering token...');
          // Add small delay to ensure service worker is fully ready
          await new Promise(resolve => setTimeout(resolve, 1000));
          await registerToken();
        } else if (permission === 'denied') {
          console.log('[FCM Provider] Permission denied by user');
        }
      } catch (error) {
        console.error('[FCM Provider] ❌ Error initializing FCM:', error);
      }
    };

    // Initialize FCM if permission is granted
    // For default/denied, user must click the button
    if (permission === 'granted') {
      // Delay initialization slightly to ensure page is fully loaded
      const initTimer = setTimeout(() => {
        initializeFCM();
      }, 1500);
      
      return () => {
        clearTimeout(initTimer);
      };
    }
  }, [user, isAuthenticated, isSupported, permission, requestPermission, registerToken]);

  // Watch for permission changes (e.g., when user grants via button)
  useEffect(() => {
    if (!user || !isAuthenticated || !isSupported) return;

    if (permission === 'granted') {
      console.log('[FCM Provider] Permission changed to granted, initializing FCM...');
      // Small delay to ensure everything is ready
      const timer = setTimeout(async () => {
        try {
          // Ensure service worker is ready
          if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
            try {
              await Promise.race([
                navigator.serviceWorker.ready,
                new Promise((_, reject) => 
                  setTimeout(() => reject(new Error('Service worker timeout')), 8000)
                )
              ]);
              console.log('[FCM Provider] Service worker ready for token registration');
            } catch (swError) {
              console.warn('[FCM Provider] Service worker check failed, but proceeding:', swError);
            }
          }
          
          await new Promise(resolve => setTimeout(resolve, 1000));
          await registerToken();
          console.log('[FCM Provider] ✅ FCM initialized after permission grant');
        } catch (error) {
          console.error('[FCM Provider] ❌ Error initializing FCM after permission grant:', error);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [permission, user, isAuthenticated, isSupported, registerToken]);

  // Expose function to request permission (for button component)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).requestNotificationPermission = async () => {
        console.log('[FCM Provider] Requesting notification permission via button');
        try {
          const granted = await requestPermission();
          if (granted) {
            console.log('[FCM Provider] Permission granted, ensuring service worker is ready...');
            
            // Ensure service worker is ready before registering token
            if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
              try {
                // Wait for service worker with longer timeout since user just granted permission
                await Promise.race([
                  navigator.serviceWorker.ready,
                  new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Service worker timeout')), 10000)
                  )
                ]);
                console.log('[FCM Provider] Service worker ready after permission grant');
              } catch (swError) {
                console.warn('[FCM Provider] Service worker not ready, but proceeding:', swError);
                // Continue anyway - useFCM hook will handle registration
              }
            }
            
            // Add delay to ensure service worker is ready
            await new Promise(resolve => setTimeout(resolve, 1500));
            await registerToken();
            localStorage.removeItem('fcm_permission_denied');
            console.log('[FCM Provider] ✅ FCM initialized successfully');
          } else {
            console.log('[FCM Provider] Permission denied by user');
            localStorage.setItem('fcm_permission_denied', 'true');
          }
        } catch (error) {
          console.error('[FCM Provider] ❌ Error requesting permission:', error);
        }
      };
    }
  }, [requestPermission, registerToken]);

  // Debug: Log permission state changes
  useEffect(() => {
    if (typeof window !== 'undefined' && isAuthenticated) {
      const currentPermission = Notification.permission;
      console.log('[FCM Provider] Permission state:', {
        currentPermission,
        permission,
        isSupported,
        hasUser: !!user,
        isAuthenticated
      });
    }
  }, [permission, isSupported, user, isAuthenticated]);

  return <>{children}</>;
}