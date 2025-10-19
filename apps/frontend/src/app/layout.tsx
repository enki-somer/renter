import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "../providers/query-provider";
import { Toaster } from "sonner";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "الملكية - AL-MALAKYA | نظام إدارة الإيجارات",
  description: "نظام شامل لإدارة العقارات والإيجارات - للأستشارات والخدمات القانونية / Legal Consulting and Services Co",
  manifest: "/manifest.json",
  icons: {
    icon: "/logo/queen.svg",
    apple: "/logo/queen.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} font-sans antialiased`}>
        <QueryProvider>
          {children}
        </QueryProvider>
        <Toaster 
          position="top-center"
          dir="rtl"
          theme="system"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-cairo), system-ui, sans-serif',
            },
            className: 'rtl:text-right',
          }}
          richColors
          closeButton
        />
      </body>
    </html>
  );
}
