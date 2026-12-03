import Link from 'next/link';
import {
  fetchActiveCategories,
  fetchLocationTree,
  fetchStationsDirectory,
} from '@/lib/api-client';
import { ExploreFilters } from '@/components/stations/ExploreFilters';
import { StationCard } from '@/components/stations/StationCard';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Explore Radio Stations',
  description:
    'Search and filter online radio stations by country, state, city, language, genre, and stream status.',
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'string') flat[k] = v;
  }

  let result;
  let categories;
  let locations;

  try {
    [result, categories, locations] = await Promise.all([
      fetchStationsDirectory(flat),
      fetchActiveCategories(),
      fetchLocationTree(),
    ]);
  } catch {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Backend Service Unavailable"
          description="Unable to reach the Panorama Group backend API. Ensure the backend server is running on BACKEND_URL (default http://localhost:4000)."
        />
      </div>
    );
  }

  const buildPageHref = (pageNum: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(flat)) {
      if (v) params.set(k, v);
    }
    params.set('page', String(pageNum));
    return `/explore?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Explore Radio Stations
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Showing {result.items.length} of {result.meta.total} approved stations across the directory.
        </p>
      </div>

      <ExploreFilters categories={categories} locations={locations} />

      <div className="mt-8">
        {result.items.length === 0 ? (
          <EmptyState
            title="No matching radio stations"
            description="Try adjusting your search query or clearing one of the country, language, or genre filters."
            action={
              <Link
                href="/explore"
                className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Show All Stations
              </Link>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((station) => (
                <StationCard key={station.id} station={station} />
              ))}
            </div>

            {result.meta.totalPages > 1 ? (
              <nav
                aria-label="Pagination"
                className="mt-10 flex items-center justify-between border-t border-slate-200 pt-6"
              >
                <p className="text-sm text-slate-600">
                  Page {result.meta.page} of {result.meta.totalPages}
                </p>
                <div className="flex gap-2">
                  {result.meta.page > 1 ? (
                    <Link
                      href={buildPageHref(result.meta.page - 1)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Previous
                    </Link>
                  ) : null}
                  {result.meta.page < result.meta.totalPages ? (
                    <Link
                      href={buildPageHref(result.meta.page + 1)}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      Next
                    </Link>
                  ) : null}
                </div>
              </nav>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
