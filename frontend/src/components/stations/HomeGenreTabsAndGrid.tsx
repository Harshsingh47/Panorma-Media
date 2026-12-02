'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Globe2, Radio } from 'lucide-react';
import { CategoryDTO, LocationTreeDTO, StationCardDTO } from '@/types/station';
import { StationCard } from '@/components/stations/StationCard';
import { cn } from '@/lib/utils';

interface HomeGenreTabsAndGridProps {
  stations: StationCardDTO[];
  categories: CategoryDTO[];
  locations: LocationTreeDTO;
}

export function HomeGenreTabsAndGrid({
  stations,
  categories,
  locations,
}: HomeGenreTabsAndGridProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>('ALL');

  const visibleStations =
    selectedSlug === 'ALL'
      ? stations
      : stations.filter((s) => s.categories.some((c) => c.slug === selectedSlug));

  const filterChips = categories.filter((c) => c.stationCount > 0 || stations.some((s) => s.categories.some((sc) => sc.slug === c.slug)));

  return (
    <>
      {/* Classic + Modern Category Filter Tabs */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSlug('ALL')}
              className={cn(
                'rounded-full px-4 py-1.5 font-display text-xs font-bold uppercase tracking-[0.12em] transition cursor-pointer',
                selectedSlug === 'ALL'
                  ? 'bg-[#f96b07] text-white shadow-sm'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-[#111315]'
              )}
            >
              All Stations
            </button>

            {filterChips.slice(0, 7).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedSlug(cat.slug)}
                className={cn(
                  'rounded-full px-4 py-1.5 font-display text-xs font-bold uppercase tracking-[0.12em] transition cursor-pointer',
                  selectedSlug === cat.slug
                    ? 'bg-[#f96b07] text-white shadow-sm'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-[#111315]'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-[#111315] hover:text-[#f96b07]"
          >
            Full Directory
            <ArrowRight className="h-3.5 w-3.5 text-[#f96b07]" />
          </Link>
        </div>

        <div className="mt-7 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.22em] text-zinc-400">
          <Radio className="h-4 w-4 text-[#f96b07]" />
          Live Featured Stations ({visibleStations.length})
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleStations.map((station) => (
            <StationCard key={station.id} station={station} />
          ))}
        </div>
      </section>

      {/* Clean Locations Bar */}
      <section className="border-t border-zinc-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
            <Globe2 className="h-4 w-4 text-[#f96b07]" />
            Browse By Region
          </div>
          <div className="flex flex-wrap gap-2">
            {locations.countries.map((country) => (
              <Link
                key={country.id}
                href={`/explore?country=${encodeURIComponent(country.slug)}`}
                className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-semibold text-[#111315] transition hover:border-[#f96b07] hover:bg-[#fff4ec] hover:text-[#f96b07]"
              >
                {country.name} ({country.stationCount})
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
