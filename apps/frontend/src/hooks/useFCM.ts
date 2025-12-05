import { useEffect, useState, useCallback } from 'react';
import { getToken, onMessage, MessagePayload } from 'firebase/messaging';
import { getFirebaseMessaging, getVapidKey } from '@/lib/firebase';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface NotificationPermissionState {
  granted: boolean;
  denied: boolean;
  loading: boolean;
}

export const useFCM = (user: { id: string } | null) => {
  const [permissionState, setPermissionState] = useState<NotificationPermissionState>({
    granted: false,
    denied: false,
    loading: true,
  });
  const [fcmToken, setFcmToken] = useState<string | null>(null);

  // Check current notification permission
  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionState({ granted: false, denied: false, loading: false });
      return;
    }

    const permission = Notification.permission;
    setPermissionState({
      granted: permission === 'granted',
      denied: permission === 'denied',
      loading: false,
    });
  }, []);

  // Register FCM token with backend
  const registerToken = useCallback(async (token: string) => {
    if (!user) return;

    try {
      // Detect platform
      const userAgent = navigator.userAgent.toLowerCase();
      let platform = 'web';
      let device_type = 'desktop';

      if (/iphone|ipad|ipod/.test(userAgent)) {
        platform = 'ios';
        device_type = 'mobile';
      } else if (/android/.test(userAgent)) {
        platform = 'android';
        device_type = 'mobile';
      } else if (/tablet|ipad/.test(userAgent)) {
        device_type = 'tablet';
      }

      // Get device name
      const device_name = `${platform.charAt(0).toUpperCase() + platform.slice(1)} ${device_type.charAt(0).toUpperCase() + device_type.slice(1)}`;

      await axios.post(
        `${API_URL}/fcm/register`,
        {
          token,
          device_type,
          device_name,
          platform,
        },
        {
          withCredentials: true,
        }
      );

      console.log('✅ FCM token registered successfully');
    } catch (error) {
      console.error('Error registering FCM token:', error);
    }
  }, [user]);

  // Request notification permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      console.warn('Notifications not supported');
      return false;
    }

    try {
      setPermissionState(prev => ({ ...prev, loading: true }));

      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      const denied = permission === 'denied';

      setPermissionState({
        granted,
        denied,
        loading: false,
      });

      if (granted) {
        // Store permission decision in localStorage
        localStorage.setItem('fcm_permission_requested', 'true');
        localStorage.setItem('fcm_permission_granted', 'true');

        // Ensure service worker is ready before getting token
        if ('serviceWorker' in navigator) {
          try {
            // Wait for service worker to be ready
            const registration = await navigator.serviceWorker.ready;
            console.log('Service worker ready:', registration);

            // Get FCM token
            const messaging = await getFirebaseMessaging();
            if (messaging) {
              const vapidKey = getVapidKey();
              const token = await getToken(messaging, {
                vapidKey,
                serviceWorkerRegistration: registration,
              });

              if (token) {
                console.log('FCM token obtained:', token.substring(0, 20) + '...');
                setFcmToken(token);
                await registerToken(token);
              } else {
                console.warn('No FCM token obtained');
              }
            }
          } catch (swError) {
            console.error('Service worker or token error:', swError);
          }
        }
      } else if (denied) {
        localStorage.setItem('fcm_permission_requested', 'true');
        localStorage.setItem('fcm_permission_granted', 'false');
      }

      return granted;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      setPermissionState(prev => ({ ...prev, loading: false }));
      return false;
    }
  }, [registerToken]);

  // Setup foreground message listener
  useEffect(() => {
    if (!permissionState.granted || !user) return;

    let unsubscribe: (() => void) | undefined;

    const setupMessageListener = async () => {
      try {
        const messaging = await getFirebaseMessaging();
        if (!messaging) return;

        // Listen for foreground messages
        unsubscribe = onMessage(messaging, (payload: MessagePayload) => {
          console.log('📬 Foreground message received:', payload);

          // Show notification using browser notification API
          if (payload.notification) {
            const notificationTitle = payload.notification.title || 'New Notification';
            const notificationOptions = {
              body: payload.notification.body || '',
              icon: '/icon-192x192.png',
              badge: '/icon-192x192.png',
              tag: payload.data?.type || 'notification',
              data: payload.data,
              requireInteraction: false,
            };

            // Check if we're in focus
            if (document.hasFocus()) {
              new Notification(notificationTitle, notificationOptions);
            }
          }
        });
      } catch (error) {
        console.error('Error setting up message listener:', error);
      }
    };

    setupMessageListener();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [permissionState.granted, user]);

  // Auto-refresh token if needed
  useEffect(() => {
    if (!permissionState.granted || !user) return;

    const refreshToken = async () => {
      try {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.ready;
          const messaging = await getFirebaseMessaging();
          if (!messaging) return;

          const vapidKey = getVapidKey();
          const token = await getToken(messaging, {
            vapidKey,
            serviceWorkerRegistration: registration,
          });

          if (token && token !== fcmToken) {
            setFcmToken(token);
            await registerToken(token);
          }
        }
      } catch (error) {
        console.error('Error refreshing FCM token:', error);
      }
    };

    // Refresh token every 24 hours
    const interval = setInterval(refreshToken, 24 * 60 * 60 * 1000);

    return () => {
      clearInterval(interval);
    };
  }, [permissionState.granted, user, fcmToken, registerToken]);

  return {
    permissionState,
    requestPermission,
    fcmToken,
  };
};

