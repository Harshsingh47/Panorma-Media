import Link from 'next/link';
import { ArrowRight, Globe2, Music, Radio } from 'lucide-react';
import { fetchHomepageData, HomepageDataDTO } from '@/lib/api-client';
import { HeroSearchAndFeatured } from '@/components/stations/HeroSearchAndFeatured';
import { StationCard } from '@/components/stations/StationCard';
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
              className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Open Admin Station Manager
            </Link>
          }
        />
      </div>
    );
  }

  const stations = data.featured.slice(0, 4);
  const heroStation = stations[0] ?? null;

  return (
    <div>
      <HeroSearchAndFeatured featuredStation={heroStation} />

      {/* Featured 4 Demo Stations */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <Radio className="h-4 w-4" />
              On Air Now
            </div>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Live Radio Stations</h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Full directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stations.map((station) => (
            <StationCard key={station.id} station={station} />
          ))}
        </div>
      </section>

      {/* Compact Quick Browse Chips (Categories + Locations) */}
      <section className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Music className="h-3.5 w-3.5 text-indigo-600" />
              Genres
            </div>
            <div className="flex flex-wrap gap-2">
              {data.categories.slice(0, 7).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/explore?category=${encodeURIComponent(cat.slug)}`}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Globe2 className="h-3.5 w-3.5 text-indigo-600" />
              Locations
            </div>
            <div className="flex flex-wrap gap-2">
              {data.locations.countries.map((country) => (
                <Link
                  key={country.id}
                  href={`/explore?country=${encodeURIComponent(country.slug)}`}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {country.name} ({country.stationCount})
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
