import Link from 'next/link';
import { fetchHomepageData, HomepageDataDTO } from '@/lib/api-client';
import { HeroSearchAndFeatured } from '@/components/stations/HeroSearchAndFeatured';
import { HomeGenreTabsAndGrid } from '@/components/stations/HomeGenreTabsAndGrid';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let data: HomepageDataDTO | null = null;
  let dbError = false;

  try {
    data = await fetchHomepageData();
  } catch (err) {
    console.error('Homepage API error:', err);
    dbError = true;
  }

  if (dbError || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Database Connection Required"
          description="Unable to reach the backend API or Neon PostgreSQL. Verify backend is running and migrated."
          action={
            <Link
              href="/admin/stations"
              className="inline-flex h-10 items-center rounded-full bg-[#f96b07] px-5 text-sm font-semibold text-white hover:bg-[#e05b00]"
            >
              Open Admin Station Manager
            </Link>
          }
        />
      </div>
    );
  }

  const stations = data.featured.slice(0, 4);

  return (
    <div>
      <HeroSearchAndFeatured stations={stations} />
      <HomeGenreTabsAndGrid
        stations={stations}
        categories={data.categories}
        locations={data.locations}
      />
    </div>
  );
}
