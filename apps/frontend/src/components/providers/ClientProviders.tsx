'use client';

import { ReactNode } from 'react';
import { QueryProvider } from '../../providers/query-provider';
import { NotificationProvider } from '../../contexts/NotificationContext';
import { Toaster } from 'sonner';
import InstallPrompt from '../pwa/InstallPrompt';
import ServiceWorkerRegistration from '../pwa/ServiceWorkerRegistration';
import FCMProvider from '../fcm/FCMProvider';

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <NotificationProvider>
        <FCMProvider>
          {children}
          <Toaster 
            position="top-center"
            dir="rtl"
            theme="system"
            toastOptions={{
              style: {
                fontFamily: 'var(--font-changa), system-ui, sans-serif',
              },
              className: 'rtl:text-right',
            }}
            richColors
            closeButton
          />
          <InstallPrompt />
          <ServiceWorkerRegistration />
        </FCMProvider>
      </NotificationProvider>
    </QueryProvider>
  );
}

