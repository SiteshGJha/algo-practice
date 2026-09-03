import './globals.css';
import React from 'react';
import { Navbar } from '@/components/Navbar';

export const metadata = {
  title: 'FinPortal SSR - Financial Stocks & Audit System',
  description: 'Mobile-first financial site with SSR stocks search, email templates, and audit logs.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
        <footer className="bg-slate-900 border-t border-slate-800 text-center py-4 text-xs text-slate-500">
          © 2026 FinPortal SSR Architecture — Next.js 14 App Router + Tailwind CSS
        </footer>
      </body>
    </html>
  );
}
