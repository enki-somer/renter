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

const siteTitle = "الملكية - AL-MALAKYA";
const siteDescription =
  "للأستشارات والخدمات القانونية / Legal Consulting and Services Co";

function getMetadataBase(): URL {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: siteTitle,
  description: siteDescription,
  manifest: "/manifest.json",
  themeColor: "#6d1625",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteTitle,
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
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/icon-180x180.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "ar_IQ",
    siteName: "الملكية",
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/og-logo.png",
        width: 1200,
        height: 1200,
        alt: "الملكية",
        type: "image/png",
      },
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "الملكية",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-logo.png"],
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
