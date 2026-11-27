import type { Metadata, Viewport } from 'next';
import { Rubik } from 'next/font/google';

import { siteConfig } from '@walklogger/shared';

import { AppFrame } from '@/components/app-frame';
import { Providers } from '@/providers/providers';

import './globals.css';

// Self-hosted by next/font at build time: no hosted stylesheet at runtime, so
// the offline shell keeps its type. Rubik is the one family: it has a real
// Hebrew voice and a heavy weight, which the display moments need.
const rubik = Rubik({
  subsets: ['hebrew', 'latin'],
  variable: '--font-rubik',
  display: 'swap',
});

export const metadata: Metadata = {
  applicationName: siteConfig.name,
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-180.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: siteConfig.shortName,
  },
  // A phone number in the footer should never become a tappable tel: link.
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    locale: 'he_IL',
  },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  width: 'device-width',
  initialScale: 1,
  // Lets the layout extend under the notch and home indicator on iOS.
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className={rubik.variable}>
        <Providers>
          <AppFrame>{children}</AppFrame>
        </Providers>
      </body>
    </html>
  );
}
