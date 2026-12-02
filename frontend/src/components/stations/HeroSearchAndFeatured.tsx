'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, MapPin, Pause, Play, Radio, Search, Volume2 } from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';
import { Badge } from '@/components/ui/badge';

export function HeroSearchAndFeatured({ featuredStation }: { featuredStation: StationCardDTO | null }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const { currentStation, playbackState, playStation } = useAudioPreview();

  const isPlayingFeatured =
    featuredStation && currentStation?.id === featuredStation.id && playbackState === 'playing';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Global Radio Directory
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Your Favourite Radio, Anytime, Anywhere.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Discover and listen to radio stations from around the world, all in one place.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by station name, language, city, or genre..."
                aria-label="Search radio stations"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 cursor-pointer"
            >
              Search
            </button>
            <Link
              href="/explore"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Explore Stations
              <ArrowRight className="h-4 w-4" />
            </Link>
          </form>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-xl ring-1 ring-slate-800">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                <Radio className="h-4 w-4" />
                Featured Station
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Radio
              </span>
            </div>

            {featuredStation ? (
              <div className="mt-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600/25 text-xl font-bold text-indigo-300 ring-1 ring-indigo-500/40">
                    {featuredStation.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/station/${featuredStation.slug}`}
                      className="block truncate text-xl font-bold text-white hover:text-indigo-300"
                    >
                      {featuredStation.name}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      {featuredStation.city ? `${featuredStation.city.name}, ` : ''}
                      {featuredStation.country.name} · {featuredStation.language.name}
                    </p>
                  </div>
                </div>

                {featuredStation.tagline ? (
                  <p className="mt-4 text-sm text-slate-300">{featuredStation.tagline}</p>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-2">
                  {featuredStation.categories.slice(0, 3).map((cat) => (
                    <Badge key={cat.id} variant="dark">
                      {cat.name}
                    </Badge>
                  ))}
                  {featuredStation.isDemoFixture ? (
                    <Badge variant="warn">Demo Fixture</Badge>
                  ) : null}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">
                  <button
                    type="button"
                    onClick={() => playStation(featuredStation)}
                    className="inline-flex h-11 items-center gap-2.5 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500 cursor-pointer"
                  >
                    {isPlayingFeatured ? (
                      <>
                        <Pause className="h-4 w-4" />
                        Pause Stream
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-current" />
                        Listen Live Now
                      </>
                    )}
                  </button>

                  <Link
                    href={`/station/${featuredStation.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    <Volume2 className="h-4 w-4 text-indigo-400" />
                    Station Page →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-800/50 p-5 text-sm text-slate-300">
                No featured stations published yet. Add and feature a station in the Admin Station Manager.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
