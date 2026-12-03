import Link from 'next/link';
import { Radio } from 'lucide-react';
import { fetchImportedStationsForReview, ImportedReviewStation } from '@/lib/api-client';
import { AdminDiscoveryConsole } from '@/components/admin/AdminDiscoveryConsole';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin — Radio Station Discovery',
};

export default async function AdminDiscoveryPage() {
  let imported: ImportedReviewStation[] = [];
  let dbWarning = false;

  try {
    imported = await fetchImportedStationsForReview();
  } catch {
    dbWarning = true;
  }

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
              <Link href="/admin/discovery" className="font-semibold text-indigo-300">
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
        {dbWarning ? (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            PostgreSQL is not currently connected—search &amp; preview work, while import &amp; review require a live database connection.
          </div>
        ) : null}
        <AdminDiscoveryConsole initialImported={imported} />
      </main>
    </div>
  );
}
