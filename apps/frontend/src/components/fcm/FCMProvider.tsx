'use client';

import { useEffect, useState, ReactNode } from 'react';
import { useFCM } from '@/hooks/useFCM';
import { useAuth } from '@/hooks/useAuth';
import NotificationPermissionModal from './NotificationPermissionModal';

interface FCMProviderProps {
  children: ReactNode;
}

export default function FCMProvider({ children }: FCMProviderProps) {
  const { user } = useAuth();
  const { permissionState, requestPermission } = useFCM(user);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Skip if not in browser environment
    if (typeof window === 'undefined') return;
    
    console.log('[FCMProvider] Checking permission state:', { 
      user: !!user, 
      permissionState,
      showModal 
    });

    // Only show modal if user is logged in and permission hasn't been requested yet
    if (!user) {
      console.log('[FCMProvider] No user, hiding modal');
      setShowModal(false);
      return;
    }

    // Check if permission was already requested
    const permissionRequested = localStorage.getItem('fcm_permission_requested');
    const permissionGranted = localStorage.getItem('fcm_permission_granted');
    
    console.log('[FCMProvider] LocalStorage state:', { 
      permissionRequested, 
      permissionGranted,
      browserPermission: 'Notification' in window ? Notification.permission : 'default'
    });

    // If permission is already granted in browser, register token
    if (permissionState.granted && permissionGranted !== 'true') {
      console.log('[FCMProvider] Permission already granted, registering token...');
      localStorage.setItem('fcm_permission_requested', 'true');
      localStorage.setItem('fcm_permission_granted', 'true');
      setShowModal(false);
      return;
    }

    // Don't show if already granted
    if (permissionGranted === 'true') {
      console.log('[FCMProvider] Permission already granted in localStorage');
      setShowModal(false);
      return;
    }

    // Don't show if permission is already denied
    if (permissionState.denied) {
      console.log('[FCMProvider] Permission denied');
      localStorage.setItem('fcm_permission_requested', 'true');
      localStorage.setItem('fcm_permission_granted', 'false');
      setShowModal(false);
      return;
    }

    // Don't show if user dismissed it before
    if (permissionRequested === 'true' && permissionGranted !== 'true') {
      console.log('[FCMProvider] User previously dismissed modal');
      setShowModal(false);
      return;
    }

    // Show modal after a delay (after user logs in successfully)
    console.log('[FCMProvider] Scheduling modal to show in 2 seconds...');
    const timer = setTimeout(() => {
      if (!permissionState.granted && !permissionState.denied && !permissionState.loading) {
        console.log('[FCMProvider] Showing permission modal');
        setShowModal(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [user, permissionState.granted, permissionState.denied, permissionState.loading]);

  const handleRequestPermission = async (): Promise<boolean> => {
    const granted = await requestPermission();
    if (granted || !granted) {
      // Close modal regardless of result
      setShowModal(false);
    }
    return granted;
  };

  const handleDismissModal = () => {
    setShowModal(false);
    // Mark as requested but not granted
    localStorage.setItem('fcm_permission_requested', 'true');
    localStorage.setItem('fcm_permission_granted', 'false');
  };

  return (
    <>
      {children}
      {showModal && (
        <NotificationPermissionModal
          onRequestPermission={handleRequestPermission}
          onDismiss={handleDismissModal}
        />
      )}
    </>
  );
}