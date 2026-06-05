import type { Metadata } from "next";
import React, { ReactNode } from "react";
import { Changa } from "next/font/google";
import { ViewTransitions } from "next-view-transitions";
import "./globals.css";
import ClientProviders from "../components/providers/ClientProviders";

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
    title: "الملكية - AL-MALAKYA",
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
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/icon-180x180.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <ViewTransitions>
      <html lang="ar" dir="rtl">
        <body className={`${changa.variable} font-sans antialiased`}>
          <ClientProviders>
            {children}
          </ClientProviders>
        </body>
      </html>
    </ViewTransitions>
  );
}
