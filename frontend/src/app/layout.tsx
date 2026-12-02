import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/auth/AuthContext';
import { Phase1PreviewProvider } from '@/components/player/Phase1PreviewProvider';

export const metadata: Metadata = {
  title: {
    default: 'Panorma Media — Live Radio. Real Vibes.',
    template: '%s | Panorma Media',
  },
  description:
    'Discover and listen to live online radio stations from around the world. Classic broadcast clarity with modern streaming.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fafaf9] text-[#111315] antialiased">
        <AuthProvider>
          <Phase1PreviewProvider>{children}</Phase1PreviewProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
