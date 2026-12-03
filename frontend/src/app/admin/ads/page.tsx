import Link from 'next/link';
import { Radio } from 'lucide-react';
import { fetchAdminStations, fetchAllAds } from '@/lib/api-client';
import { AdminAdsManager } from '@/components/admin/AdminAdsManager';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin — Advertisements & Campaigns',
};

export default async function AdminAdsPage() {
  try {
    const [ads, stations] = await Promise.all([fetchAllAds(), fetchAdminStations()]);

    return (
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-slate-900 text-white">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2 text-sm font-bold">
                <Radio className="h-4 w-4 text-indigo-400" />
                Panorama Group <span className="font-normal text-slate-400">/ Admin</span>
              </Link>
              <nav className="flex items-center gap-4 text-xs">
                <Link href="/admin/stations" className="text-slate-300 hover:text-white">
                  Stations
                </Link>
                <Link href="/admin/discovery" className="text-slate-300 hover:text-white">
                  Radio Discovery
                </Link>
                <Link href="/admin/ads" className="font-semibold text-indigo-300">
                  Ads &amp; Campaigns
                </Link>
              </nav>
            </div>
            <Link href="/explore" className="text-xs text-slate-300 hover:text-white">
              Public Directory →
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <AdminAdsManager initialAds={ads} stations={stations} />
        </main>
      </div>
    );
  } catch {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Backend Unavailable"
          description="Unable to load advertisements from the backend API."
        />
      </div>
    );
  }
}
