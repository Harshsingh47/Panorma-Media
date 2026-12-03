import Link from 'next/link';
import { Radio } from 'lucide-react';
import {
  fetchActiveCategories,
  fetchAdminStations,
  fetchLocationTree,
} from '@/lib/api-client';
import { AdminStationsManager } from '@/components/admin/AdminStationsManager';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin — Station Management',
};

export default async function AdminStationsPage() {
  try {
    const [stations, categories, locations] = await Promise.all([
      fetchAdminStations(),
      fetchActiveCategories(),
      fetchLocationTree(),
    ]);

    return (
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-slate-900 text-white">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2 text-sm font-bold">
                <Radio className="h-4 w-4 text-indigo-400" />
                Panorama Group <span className="text-slate-400 font-normal">/ Admin</span>
              </Link>
              <nav className="flex items-center gap-4 text-xs">
                <Link href="/admin/stations" className="font-semibold text-indigo-300">
                  Stations
                </Link>
                <Link href="/admin/discovery" className="text-slate-300 hover:text-white">
                  Radio Discovery
                </Link>
                <Link href="/admin/ads" className="text-slate-300 hover:text-white">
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
          <AdminStationsManager
            initialStations={stations}
            categories={categories}
            locations={locations}
          />
        </main>
      </div>
    );
  } catch {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Database Not Connected"
          description="Configure PostgreSQL DATABASE_URL and run npx prisma migrate dev && npm run db:seed before using Admin Station Management."
          action={
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white"
            >
              Back to Home
            </Link>
          }
        />
      </div>
    );
  }
}
