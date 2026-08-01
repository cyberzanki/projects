import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Trading Dashboard & License Manager',
  description: 'Pro Trading Analytics and Bot License Management System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="bg-[#070A12] text-[#EEF2F9] antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
