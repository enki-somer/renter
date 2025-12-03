'use client';

import { useEffect, useState } from 'react';
import { useFCM } from '../../hooks/useFCM';
import { useAuth } from '../../hooks/useAuth';
import NotificationPermissionModal from './NotificationPermissionModal';
import { toast } from 'sonner';

export default function FCMProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { isSupported, permission, requestPermission, registerToken, unregisterToken } = useFCM();
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [hasShownModal, setHasShownModal] = useState(false);

  // Initialize FCM for all authenticated users (admin, collector, owner)
  useEffect(() => {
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

    // Check if permission was previously denied
    const storedPermissionDenied = localStorage.getItem('fcm_permission_denied');
    const hasShownModalStored = localStorage.getItem('fcm_modal_shown');
    
    // If permission is default and we haven't shown modal, show it
    // Clear stored denial if permission is back to default (user might have reset browser settings)
    if (permission === 'default' && storedPermissionDenied) {
      console.log('[FCM Provider] Permission reset to default, clearing stored denial');
      localStorage.removeItem('fcm_permission_denied');
    }
    
    // Show modal if permission is not granted
    // Show more aggressively - even if shown before, if permission is default (not denied)
    if (permission !== 'granted') {
      if (permission === 'default' && !storedPermissionDenied) {
        // Permission is default (not asked yet) - show modal
        console.log('[FCM Provider] Will show permission modal in 3 seconds (permission is default)');
        const timer = setTimeout(() => {
          console.log('[FCM Provider] Showing permission modal now');
          setShowPermissionModal(true);
          setHasShownModal(true);
          localStorage.setItem('fcm_modal_shown', 'true');
        }, 3000);
        return () => clearTimeout(timer);
      } else if (permission === 'denied' || storedPermissionDenied) {
        console.log('[FCM Provider] Permission denied, modal will not auto-show:', {
          permission,
          storedPermissionDenied: !!storedPermissionDenied
        });
        // Show a toast reminder if permission was denied
        if (permission === 'denied' && !hasShownModal) {
          setTimeout(() => {
            toast.warning('الإشعارات معطلة', {
              description: 'للاستفادة من الإشعارات الفورية، يرجى تفعيلها من إعدادات المتصفح أو النقر على أيقونة الجرس',
              duration: 5000,
            });
            setHasShownModal(true);
          }, 5000);
        }
        // Don't auto-show if denied, but user can still click bell button
      }
    } else if (permission === 'granted') {
      console.log('[FCM Provider] Permission already granted');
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

    // Initialize FCM if permission is granted
    // For default/denied, we rely on the modal
    if (permission === 'granted') {
      // Delay initialization slightly to ensure page is fully loaded
      const initTimer = setTimeout(() => {
        initializeFCM();
      }, 1500);
      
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

  // Watch for permission changes (e.g., when user grants via modal)
  useEffect(() => {
    if (!user || !isAuthenticated || !isSupported) return;

    if (permission === 'granted' && showPermissionModal === false) {
      console.log('[FCM Provider] Permission changed to granted, initializing FCM...');
      // Small delay to ensure everything is ready
      const timer = setTimeout(async () => {
        try {
          await new Promise(resolve => setTimeout(resolve, 1000));
          await registerToken();
          console.log('[FCM Provider] ✅ FCM initialized after permission grant');
        } catch (error) {
          console.error('[FCM Provider] ❌ Error initializing FCM after permission grant:', error);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [permission, user, isAuthenticated, isSupported, registerToken, showPermissionModal]);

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
        console.log('[FCM Provider] Manual trigger to show notification modal');
        setShowPermissionModal(true);
        setHasShownModal(true);
        localStorage.removeItem('fcm_permission_denied');
        localStorage.removeItem('fcm_modal_shown');
      };
    }
  }, []);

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

  return (
    <>
      {children}
      <NotificationPermissionModal
        isOpen={showPermissionModal}
        onClose={() => {
          console.log('[FCM Provider] Permission modal closed');
          setShowPermissionModal(false);
          // Only store denial if permission was actually denied
          if (Notification.permission === 'denied') {
            localStorage.setItem('fcm_permission_denied', 'true');
          }
        }}
        onRequestPermission={handleRequestPermission}
        permission={permission}
      />
    </>
  );
}

