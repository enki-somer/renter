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
      console.log('[FCM] VAPID key check:', vapidKey ? `Found (${vapidKey.substring(0, 10)}...)` : 'MISSING');
      
      if (!vapidKey) {
        console.error('[FCM] ❌ VAPID key not configured! Check NEXT_PUBLIC_FIREBASE_VAPID_KEY environment variable');
        return null;
      }

      // Check notification permission first
      const currentPermission = Notification.permission;
      console.log('[FCM] Notification permission:', currentPermission);
      
      if (currentPermission !== 'granted') {
        console.warn('[FCM] Notification permission not granted:', currentPermission);
        return null;
      }

      console.log('[FCM] Starting token retrieval...');
      console.log('[FCM] Messaging available:', !!messaging);
      console.log('[FCM] Is supported:', isSupported);

      // Get or register service worker for FCM
      let serviceWorkerRegistration: ServiceWorkerRegistration | null = null;
      
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        try {
          // Check for existing firebase-messaging-sw.js registration first
          const registrations = await navigator.serviceWorker.getRegistrations();
          const firebaseSw = registrations.find(
            reg => reg.active?.scriptURL?.includes('firebase-messaging-sw.js')
          );

          if (firebaseSw) {
            serviceWorkerRegistration = firebaseSw;
            console.log('[FCM] Using existing firebase-messaging-sw.js:', {
              scope: firebaseSw.scope,
              origin: window.location.origin
            });
          } else {
            // Check if any service worker is ready (could be sw.js from next-pwa)
            try {
              const readyRegistration = await navigator.serviceWorker.ready;
              if (readyRegistration && readyRegistration.active) {
                // Use existing service worker if it's already controlling the page
                serviceWorkerRegistration = readyRegistration;
                console.log('[FCM] Using existing service worker:', {
                  scope: readyRegistration.scope,
                  scriptURL: readyRegistration.active.scriptURL,
                  origin: window.location.origin
                });
              }
            } catch (readyError) {
              // No ready service worker, will register firebase-messaging-sw.js
            }

            // If no suitable service worker found, register firebase-messaging-sw.js
            if (!serviceWorkerRegistration) {
              console.log('[FCM] Registering firebase-messaging-sw.js...');
              serviceWorkerRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
                scope: '/',
              });
              console.log('[FCM] ✅ Firebase messaging service worker registered:', {
                scope: serviceWorkerRegistration.scope,
                origin: window.location.origin
              });
            }
          }

          // Ensure service worker is ready (with timeout to prevent hanging)
          if (serviceWorkerRegistration) {
            try {
              await Promise.race([
                Promise.all([
                  serviceWorkerRegistration.update(),
                  navigator.serviceWorker.ready
                ]),
                new Promise((_, reject) => 
                  setTimeout(() => reject(new Error('Service worker ready timeout')), 5000)
                )
              ]);
              console.log('[FCM] Service worker is ready:', {
                scope: serviceWorkerRegistration.scope,
                origin: window.location.origin
              });
            } catch (readyError) {
              console.warn('[FCM] Service worker ready check timed out, but continuing:', readyError);
              // Continue anyway - getToken might still work
            }
          }
        } catch (swError) {
          console.error('[FCM] ❌ Error with service worker:', swError);
          // Continue without service worker registration - getToken might still work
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
      } else {
        console.log('[FCM] No service worker registration, using default (Firebase will handle)');
      }

      console.log('[FCM] Requesting FCM token with options:', {
        hasVapidKey: !!tokenOptions.vapidKey,
        hasServiceWorker: !!tokenOptions.serviceWorkerRegistration
      });
      
      let currentToken: string | null = null;
      
      try {
        console.log('[FCM] Calling getToken()...');
        currentToken = await getToken(messaging, tokenOptions);
        console.log('[FCM] getToken() returned:', currentToken ? 'Token received' : 'null');
      } catch (tokenError: any) {
        console.error('[FCM] ❌ First token retrieval attempt failed:', tokenError);
        console.error('[FCM] Error details:', {
          name: tokenError?.name,
          message: tokenError?.message,
          code: tokenError?.code
        });
        
        // If service worker registration failed, try without it
        if (!serviceWorkerRegistration) {
          console.log('[FCM] Retrying token retrieval without service worker registration...');
          await new Promise(resolve => setTimeout(resolve, 1000));
          try {
            console.log('[FCM] Retry attempt - calling getToken() without service worker...');
            currentToken = await getToken(messaging, { vapidKey });
            console.log('[FCM] Retry getToken() returned:', currentToken ? 'Token received' : 'null');
          } catch (retryError: any) {
            console.error('[FCM] ❌ Retry without service worker also failed:', retryError);
            console.error('[FCM] Retry error details:', {
              name: retryError?.name,
              message: retryError?.message,
              code: retryError?.code
            });
          }
        }
      }
      
      if (currentToken) {
        console.log('[FCM] ✅ Token retrieved successfully:', currentToken.substring(0, 20) + '...');
        console.log('[FCM] Full token length:', currentToken.length);
        setToken(currentToken);
        return currentToken;
      } else {
        console.warn('[FCM] ⚠️ No registration token available');
        console.warn('[FCM] Permission status:', Notification.permission);
        console.warn('[FCM] Messaging available:', !!messaging);
        console.warn('[FCM] Service worker registration:', serviceWorkerRegistration ? 'exists' : 'none');
        return null;
      }
    } catch (error) {
      console.error('[FCM] ❌ Error retrieving token:', error);
      
      // Final retry attempt without service worker
      if (error instanceof Error) {
        console.log('[FCM] Final retry attempt without service worker...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
          const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
          if (vapidKey && Notification.permission === 'granted') {
            const retryToken = await getToken(messaging, { vapidKey });
            if (retryToken) {
              console.log('[FCM] ✅ Token retrieved on final retry');
              setToken(retryToken);
              return retryToken;
            }
          }
        } catch (retryError) {
          console.error('[FCM] ❌ Final retry failed:', retryError);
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
      console.log('[FCM] Token to register (first 20 chars):', tokenToRegister.substring(0, 20) + '...');
      console.log('[FCM] Token length:', tokenToRegister.length);
      
      const deviceInfo = {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        timestamp: new Date().toISOString(),
      };

      console.log('[FCM] Making request to /api/fcm/register...');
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

      console.log('[FCM] Response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[FCM] ❌ Registration failed:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        throw new Error(`Failed to register FCM token: ${response.status} ${errorText}`);
      }

      const responseData = await response.json();
      console.log('[FCM] ✅ Token registered successfully with backend:', responseData);
    } catch (error) {
      console.error('[FCM] ❌ Error registering FCM token:', error);
      if (error instanceof Error) {
        console.error('[FCM] Error details:', {
          message: error.message,
          stack: error.stack
        });
      }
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

