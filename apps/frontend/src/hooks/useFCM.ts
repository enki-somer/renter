import { useState, useEffect, useCallback } from 'react';
import { getToken, onMessage, Messaging } from 'firebase/messaging';
import { messaging } from '../lib/firebase';
import { authApi } from '../lib/api';
import { toast } from 'sonner';

interface UseFCMReturn {
  token: string | null;
  isSupported: boolean;
  permission: NotificationPermission | null;
  requestPermission: () => Promise<boolean>;
  registerToken: () => Promise<void>;
  unregisterToken: () => Promise<void>;
}

export function useFCM(): UseFCMReturn {
  const [token, setToken] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  // Check if FCM is supported
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const supported = 
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window &&
      messaging !== undefined;

    const currentPermission = Notification.permission;
    
    console.log('[FCM] Initialization check:', {
      supported,
      hasServiceWorker: 'serviceWorker' in navigator,
      hasPushManager: 'PushManager' in window,
      hasNotification: 'Notification' in window,
      hasMessaging: messaging !== undefined,
      permission: currentPermission,
    });

    setIsSupported(supported);
    setPermission(currentPermission);
  }, []);

  // Request notification permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported || !messaging) {
      console.warn('[FCM] Not supported or messaging not initialized');
      return false;
    }

    // Check current permission state
    const currentPermission = Notification.permission;
    console.log('[FCM] Current permission state:', currentPermission);

    if (currentPermission === 'granted') {
      console.log('[FCM] Permission already granted');
      setPermission('granted');
      return true;
    }

    if (currentPermission === 'denied') {
      console.warn('[FCM] Permission previously denied by user');
      setPermission('denied');
      return false;
    }

    try {
      console.log('[FCM] Requesting notification permission...');
      const permission = await Notification.requestPermission();
      console.log('[FCM] Permission result:', permission);
      setPermission(permission);

      if (permission === 'granted') {
        console.log('[FCM] ✅ Permission granted');
        toast.success('تم تفعيل الإشعارات بنجاح', {
          description: 'ستصلك إشعارات فورية عند وجود مصروفات جديدة',
        });
        return true;
      } else if (permission === 'denied') {
        console.warn('[FCM] Permission denied by user');
        // Don't show error toast if denied - let the modal handle it
        return false;
      } else {
        console.log('[FCM] Permission default - user hasn\'t made a choice');
        // Default state - user hasn't made a choice yet
        return false;
      }
    } catch (error) {
      console.error('[FCM] ❌ Error requesting notification permission:', error);
      return false;
    }
  }, [isSupported]);

  // Get FCM token
  const getFCMToken = useCallback(async (): Promise<string | null> => {
    if (!isSupported || !messaging) {
      console.log('[FCM] Not supported or messaging not initialized');
      return null;
    }

    try {
      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!vapidKey) {
        console.warn('[FCM] VAPID key not configured');
        return null;
      }

      // Check notification permission first
      if (Notification.permission !== 'granted') {
        console.warn('[FCM] Notification permission not granted:', Notification.permission);
        return null;
      }

      console.log('[FCM] Starting token retrieval...');

      // Get active service worker registration (could be sw.js from next-pwa or firebase-messaging-sw.js)
      let serviceWorkerRegistration: ServiceWorkerRegistration | null = null;
      
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        try {
          // First, try to get any existing ready service worker
          // This could be sw.js from next-pwa or firebase-messaging-sw.js
          const readyRegistration = await navigator.serviceWorker.ready;
          if (readyRegistration) {
            serviceWorkerRegistration = readyRegistration;
            console.log('[FCM] Using existing service worker:', {
              scope: serviceWorkerRegistration.scope,
              scriptURL: serviceWorkerRegistration.active?.scriptURL || 'N/A',
              origin: window.location.origin
            });
          }
        } catch (swError) {
          console.warn('[FCM] No ready service worker found, checking registrations...', swError);
        }

        // If no service worker is ready, check existing registrations
        if (!serviceWorkerRegistration) {
          try {
            const registrations = await navigator.serviceWorker.getRegistrations();
            // Find any registration that matches our origin
            const origin = window.location.origin;
            serviceWorkerRegistration = registrations.find(
              reg => reg.scope.startsWith(origin + '/')
            ) || null;

            if (serviceWorkerRegistration) {
              console.log('[FCM] Found existing service worker registration:', {
                scope: serviceWorkerRegistration.scope,
                scriptURL: serviceWorkerRegistration.active?.scriptURL || 'N/A'
              });
              // Wait for it to be ready
              await serviceWorkerRegistration.update();
              await new Promise(resolve => setTimeout(resolve, 500));
            }
          } catch (regError) {
            console.warn('[FCM] Error checking registrations:', regError);
          }
        }

        // If still no service worker, register firebase-messaging-sw.js
        if (!serviceWorkerRegistration) {
          try {
            console.log('[FCM] No service worker found, registering firebase-messaging-sw.js...');
            serviceWorkerRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
              scope: '/',
            });
            console.log('[FCM] Firebase messaging service worker registered:', {
              scope: serviceWorkerRegistration.scope,
              origin: window.location.origin
            });
            
            // Wait for service worker to be ready
            await serviceWorkerRegistration.update();
            await new Promise(resolve => setTimeout(resolve, 1000));
          } catch (swError) {
            console.warn('[FCM] Failed to register Firebase service worker:', swError);
            // Last resort: try to get ready service worker
            try {
              serviceWorkerRegistration = await navigator.serviceWorker.ready;
            } catch (e) {
              console.warn('[FCM] Could not get service worker registration:', e);
            }
          }
        }

        // Ensure service worker is ready
        if (serviceWorkerRegistration) {
          await navigator.serviceWorker.ready;
          console.log('[FCM] Service worker is ready:', {
            scope: serviceWorkerRegistration.scope,
            origin: window.location.origin
          });
        }
      }

      const tokenOptions: { vapidKey: string; serviceWorkerRegistration?: ServiceWorkerRegistration } = {
        vapidKey,
      };
      
      if (serviceWorkerRegistration) {
        tokenOptions.serviceWorkerRegistration = serviceWorkerRegistration;
        console.log('[FCM] Using service worker registration:', {
          scope: serviceWorkerRegistration.scope,
          origin: window.location.origin
        });
      }

      console.log('[FCM] Requesting FCM token...');
      const currentToken = await getToken(messaging, tokenOptions);
      
      if (currentToken) {
        console.log('[FCM] ✅ Token retrieved successfully');
        setToken(currentToken);
        return currentToken;
      } else {
        console.log('[FCM] No registration token available - permission may not be granted');
        return null;
      }
    } catch (error) {
      console.error('[FCM] ❌ Error retrieving token:', error);
      
      // If error is about service worker, try again after a delay
      if (error instanceof Error && (error.message.includes('Service Worker') || error.message.includes('messaging') || error.name === 'AbortError')) {
        console.log('[FCM] Retrying token retrieval after delay...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
          const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
          if (vapidKey && Notification.permission === 'granted') {
            const retryToken = await getToken(messaging, { vapidKey });
            if (retryToken) {
              console.log('[FCM] ✅ Token retrieved on retry');
              setToken(retryToken);
              return retryToken;
            }
          }
        } catch (retryError) {
          console.error('[FCM] ❌ Retry failed:', retryError);
        }
      }
      return null;
    }
  }, [isSupported, messaging]);

  // Register token with backend
  const registerToken = useCallback(async () => {
    // Ensure we have permission before registering
    if (Notification.permission !== 'granted') {
      console.warn('[FCM] Cannot register token - permission not granted');
      return;
    }

    let tokenToRegister = token;
    if (!tokenToRegister) {
      console.log('[FCM] No token available, fetching new token...');
      const newToken = await getFCMToken();
      if (!newToken) {
        console.warn('[FCM] Failed to get FCM token for registration');
        return;
      }
      tokenToRegister = newToken;
    }

    if (!tokenToRegister) {
      console.warn('[FCM] No token to register');
      return;
    }

    try {
      console.log('[FCM] Registering token with backend...');
      const deviceInfo = {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        timestamp: new Date().toISOString(),
      };

      const response = await fetch('/api/fcm/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          token: tokenToRegister,
          device_info: deviceInfo,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to register FCM token: ${response.status} ${errorText}`);
      }

      console.log('[FCM] ✅ Token registered successfully with backend');
    } catch (error) {
      console.error('[FCM] ❌ Error registering FCM token:', error);
    }
  }, [token, getFCMToken]);

  // Unregister token
  const unregisterToken = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`/api/fcm/token/${encodeURIComponent(token)}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to unregister FCM token');
      }

      setToken(null);
      console.log('✅ FCM token unregistered successfully');
    } catch (error) {
      console.error('Error unregistering FCM token:', error);
    }
  }, [token]);

  // Listen for foreground messages
  useEffect(() => {
    if (!isSupported || !messaging) {
      console.log('[FCM] Foreground message listener not initialized - not supported or messaging unavailable');
      return;
    }

    console.log('[FCM] Setting up foreground message listener...');

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('[FCM] 📨 Foreground message received:', payload);
      
      const notification = payload.notification;
      if (notification) {
        // Show toast notification
        toast.info(notification.title || 'إشعار جديد', {
          description: notification.body,
          duration: 5000,
        });

        // Dispatch custom event for NotificationPanel
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('fcm-message', { detail: payload })
          );
        }

        // Always show browser notification if permission is granted
        // This ensures notifications show even when app is in foreground
        if (Notification.permission === 'granted') {
          try {
            console.log('[FCM] Showing browser notification...');
            const browserNotification = new Notification(notification.title || 'إشعار جديد', {
              body: notification.body,
              icon: notification.icon || '/icon-192x192.png',
              badge: '/icon-192x192.png',
              tag: payload.data?.expenseId || 'fcm-notification',
              requireInteraction: false,
              data: payload.data || {},
            });

            // Handle notification click
            browserNotification.onclick = () => {
              window.focus();
              browserNotification.close();
              if (payload.data?.url) {
                window.location.href = payload.data.url;
              }
            };

            console.log('[FCM] ✅ Browser notification displayed');
          } catch (notifError) {
            console.error('[FCM] ❌ Error showing browser notification:', notifError);
          }
        } else {
          console.warn('[FCM] Cannot show notification - permission not granted:', Notification.permission);
        }
      }

      // Handle notification click via data URL
      if (payload.data?.url) {
        // Store URL for potential navigation
        console.log('[FCM] Notification contains URL:', payload.data.url);
      }
    });

    console.log('[FCM] ✅ Foreground message listener active');

    return () => {
      console.log('[FCM] Cleaning up foreground message listener');
      unsubscribe();
    };
  }, [isSupported]);

  return {
    token,
    isSupported,
    permission,
    requestPermission,
    registerToken,
    unregisterToken,
  };
}

