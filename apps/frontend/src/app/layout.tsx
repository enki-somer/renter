import type { Metadata } from "next";
import React, { ReactNode } from "react";
import { Changa } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "../providers/query-provider";
import { NotificationProvider } from "../contexts/NotificationContext";
import { Toaster } from "sonner";
import InstallPrompt from "../components/pwa/InstallPrompt";
import ServiceWorkerRegistration from "../components/pwa/ServiceWorkerRegistration";
import FCMProvider from "../components/fcm/FCMProvider";

const changa = Changa({
  variable: "--font-changa",
  subsets: ["arabic", "latin"],
  display: "swap",
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "الملكية - AL-MALAKYA ",
  description: "للأستشارات والخدمات القانونية / Legal Consulting and Services Co",
  manifest: "/manifest.json",
  themeColor: "#6d1625",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "إدارة الإيجار",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: "cover",
  },
  icons: {
    icon: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${changa.variable} font-sans antialiased`}>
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
      </body>
    </html>
  );
}
