import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Notification System Platform | SystemCraft HLD & RabbitMQ',
  description:
    'Distributed multi-channel notification platform with RabbitMQ topic fan-out, Air Traffic Control (ATC), quiet hours, and real-time delivery',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
