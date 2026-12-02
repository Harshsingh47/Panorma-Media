import Link from 'next/link';
import { Globe2, MapPin } from 'lucide-react';
import { fetchLocationTree } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Browse Radio by Location',
  description: 'Explore online radio stations organized by country, state, city, and broadcast language.',
};

export default async function LocationsPage() {
  let tree;
  try {
    tree = await fetchLocationTree();
  } catch {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Backend Service Unavailable"
          description="Unable to load locations from the backend API."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Browse by Location &amp; Language
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Discover stations broadcasting from countries, states, and cities worldwide.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {tree.countries.map((country) => (
          <div
            key={country.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <Link
                href={`/explore?country=${encodeURIComponent(country.slug)}`}
                className="flex items-center gap-2.5 text-lg font-bold text-slate-900 hover:text-indigo-600"
              >
                <Globe2 className="h-5 w-5 text-indigo-600" />
                {country.name}
              </Link>
              <Badge variant="brand">{country.stationCount} stations</Badge>
            </div>

            <div className="mt-4 space-y-4">
              {country.states.map((state) => (
                <div key={state.id}>
                  <Link
                    href={`/explore?country=${encodeURIComponent(country.slug)}&state=${encodeURIComponent(state.slug)}`}
                    className="text-sm font-semibold text-slate-800 hover:text-indigo-600"
                  >
                    {state.name} ({state.stationCount})
                  </Link>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {state.cities.map((city) => (
                      <Link
                        key={city.id}
                        href={`/explore?country=${encodeURIComponent(country.slug)}&state=${encodeURIComponent(state.slug)}&city=${encodeURIComponent(city.slug)}`}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <MapPin className="h-3 w-3 text-slate-400" />
                        {city.name} ({city.stationCount})
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Broadcast Languages</h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {tree.languages.map((lang) => (
            <Link
              key={lang.id}
              href={`/explore?language=${encodeURIComponent(lang.slug)}`}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {lang.name} · <span className="text-slate-500">{lang.stationCount}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
