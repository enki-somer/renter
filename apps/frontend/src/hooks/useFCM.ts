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

    setIsSupported(supported);
    setPermission(Notification.permission);
  }, []);

  // Request notification permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported || !messaging) {
      console.warn('FCM not supported');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setPermission(permission);

      if (permission === 'granted') {
        toast.success('تم تفعيل الإشعارات بنجاح', {
          description: 'ستصلك إشعارات فورية عند وجود مصروفات جديدة',
        });
        return true;
      } else if (permission === 'denied') {
        // Don't show error toast if denied - let the modal handle it
        return false;
      } else {
        // Default state - user hasn't made a choice yet
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, [isSupported]);

  // Get FCM token
  const getFCMToken = useCallback(async (): Promise<string | null> => {
    if (!isSupported || !messaging) {
      return null;
    }

    try {
      // Ensure service worker is ready before getting token
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        try {
          // Wait for service worker to be ready
          await navigator.serviceWorker.ready;
        } catch (swError) {
          console.warn('Service worker ready check failed:', swError);
          // Continue anyway - Firebase will handle registration
        }
      }

      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!vapidKey) {
        console.warn('VAPID key not configured');
        return null;
      }

      // Firebase will automatically register /firebase-messaging-sw.js if needed
      // Pass serviceWorkerRegistration to ensure it uses the correct registration
      let serviceWorkerRegistration: ServiceWorkerRegistration | undefined;
      try {
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
          serviceWorkerRegistration = await navigator.serviceWorker.ready;
        }
      } catch (error) {
        console.warn('Could not get service worker registration:', error);
      }

      const tokenOptions: { vapidKey: string; serviceWorkerRegistration?: ServiceWorkerRegistration } = {
        vapidKey,
      };
      
      if (serviceWorkerRegistration) {
        tokenOptions.serviceWorkerRegistration = serviceWorkerRegistration;
      }

      const currentToken = await getToken(messaging, tokenOptions);
      
      if (currentToken) {
        setToken(currentToken);
        return currentToken;
      } else {
        console.log('No registration token available.');
        return null;
      }
    } catch (error) {
      console.error('An error occurred while retrieving token:', error);
      // If error is about service worker, try again after a delay
      if (error instanceof Error && (error.message.includes('Service Worker') || error.name === 'AbortError')) {
        console.log('Service worker not ready, retrying after delay...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
          const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
          if (vapidKey) {
            const retryToken = await getToken(messaging, { vapidKey });
            if (retryToken) {
              setToken(retryToken);
              return retryToken;
            }
          }
        } catch (retryError) {
          console.error('Retry failed:', retryError);
        }
      }
      return null;
    }
  }, [isSupported, messaging]);

  // Register token with backend
  const registerToken = useCallback(async () => {
    if (!token) {
      const newToken = await getFCMToken();
      if (!newToken) return;
    }

    const tokenToRegister = token || await getFCMToken();
    if (!tokenToRegister) return;

    try {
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
        throw new Error('Failed to register FCM token');
      }

      console.log('✅ FCM token registered successfully');
    } catch (error) {
      console.error('Error registering FCM token:', error);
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
    if (!isSupported || !messaging) return;

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('Message received:', payload);
      
      const notification = payload.notification;
      if (notification) {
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

        // Show browser notification if permission granted
        if (Notification.permission === 'granted') {
          new Notification(notification.title || 'إشعار جديد', {
            body: notification.body,
            icon: notification.icon || '/icon-192x192.png',
            badge: '/icon-192x192.png',
          });
        }
      }

      // Handle notification click
      if (payload.data?.url) {
        window.location.href = payload.data.url;
      }
    });

    return () => {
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

