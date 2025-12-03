'use client';

import { useEffect, useState } from 'react';
import { useFCM } from '../../hooks/useFCM';
import { useAuth } from '../../hooks/useAuth';
import NotificationPermissionModal from './NotificationPermissionModal';

export default function FCMProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { isSupported, permission, requestPermission, registerToken, unregisterToken } = useFCM();
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [hasShownModal, setHasShownModal] = useState(false);

  // Initialize FCM for all authenticated users (admin, collector, owner)
  useEffect(() => {
    if (!user || !isAuthenticated || !isSupported) {
      console.log('[FCM Provider] Skipping initialization:', {
        hasUser: !!user,
        isAuthenticated,
        isSupported,
      });
      return;
    }

    console.log('[FCM Provider] Initializing FCM for user:', user.id);

    // Check if permission was previously denied
    const storedPermissionDenied = localStorage.getItem('fcm_permission_denied');
    
    // Show modal if permission is not granted and we haven't shown it yet
    // In production, browsers require user interaction, so we show modal instead of auto-requesting
    if (permission !== 'granted' && !hasShownModal && !storedPermissionDenied) {
      console.log('[FCM Provider] Showing permission modal');
      // Delay showing modal slightly to avoid showing immediately on page load
      const timer = setTimeout(() => {
        setShowPermissionModal(true);
        setHasShownModal(true);
      }, 2000); // Show after 2 seconds

      return () => clearTimeout(timer);
    }

    // Request permission and register token
    const initializeFCM = async () => {
      try {
        console.log('[FCM Provider] Starting FCM initialization, permission:', permission);

        // Ensure service worker is ready before initializing FCM
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
          try {
            // Wait for service worker to be ready (with timeout)
            await Promise.race([
              navigator.serviceWorker.ready,
              new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Service worker timeout')), 5000)
              )
            ]);
            console.log('[FCM Provider] Service worker is ready');
          } catch (swError) {
            console.warn('[FCM Provider] Service worker not ready, but proceeding:', swError);
            // Continue anyway - Firebase will handle registration
          }
        }

        // Only auto-request if permission is default (not denied)
        // In production, we rely on the modal for user interaction
        if (permission === 'default') {
          // Don't auto-request in production - wait for user to click modal button
          // This ensures we have user interaction which is required by browsers
          console.log('[FCM Provider] Permission is default - waiting for user interaction via modal');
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

    // Only auto-initialize if permission is granted
    // For default/denied, we rely on the modal
    if (permission === 'granted') {
      // Delay initialization slightly to ensure page is fully loaded
      const initTimer = setTimeout(() => {
        initializeFCM();
      }, 1000);
      
      return () => clearTimeout(initTimer);
    }

    // Cleanup: unregister token on unmount or logout
    return () => {
      // Only unregister if user is logging out
      if (!user || !isAuthenticated) {
        unregisterToken();
      }
    };
  }, [user, isAuthenticated, isSupported, permission, requestPermission, registerToken, unregisterToken, hasShownModal]);

  const handleRequestPermission = async () => {
    console.log('[FCM Provider] User clicked request permission button');
    try {
      const granted = await requestPermission();
      if (granted) {
        console.log('[FCM Provider] Permission granted, registering token...');
        // Add delay to ensure service worker is ready
        await new Promise(resolve => setTimeout(resolve, 1000));
        await registerToken();
        setShowPermissionModal(false);
        localStorage.removeItem('fcm_permission_denied');
        console.log('[FCM Provider] ✅ FCM initialized successfully');
      } else {
        console.log('[FCM Provider] Permission denied by user');
        localStorage.setItem('fcm_permission_denied', 'true');
      }
    } catch (error) {
      console.error('[FCM Provider] ❌ Error in handleRequestPermission:', error);
    }
  };

  // Expose function to show modal manually (for settings button)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).showNotificationPermissionModal = () => {
        setShowPermissionModal(true);
        localStorage.removeItem('fcm_permission_denied');
      };
    }
  }, []);

  return (
    <>
      {children}
      <NotificationPermissionModal
        isOpen={showPermissionModal}
        onClose={() => {
          setShowPermissionModal(false);
          localStorage.setItem('fcm_permission_denied', 'true');
        }}
        onRequestPermission={handleRequestPermission}
        permission={permission}
      />
    </>
  );
}

