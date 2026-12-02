import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/auth/AuthContext';
import { Phase1PreviewProvider } from '@/components/player/Phase1PreviewProvider';

export const metadata: Metadata = {
  title: {
    default: 'Panorma Media — Your Favourite Radio, Anytime, Anywhere',
    template: '%s | Panorma Media',
  },
  description:
    'Discover and listen to live online radio stations from around the world by country, state, city, language, and genre.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <AuthProvider>
          <Phase1PreviewProvider>{children}</Phase1PreviewProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
