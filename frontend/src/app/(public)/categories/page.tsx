import Link from 'next/link';
import { Radio } from 'lucide-react';
import { fetchActiveCategories } from '@/lib/api-client';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Radio Categories & Genres',
  description: 'Browse live online radio stations by music genre, talk format, news, and language.',
};

export default async function CategoriesPage() {
  let categories;
  try {
    categories = await fetchActiveCategories();
  } catch {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Backend Service Unavailable"
          description="Unable to load categories from the backend API."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Browse Radio Categories
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Select a genre or format to filter stations across the directory.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/explore?category=${encodeURIComponent(cat.slug)}`}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white">
                <Radio className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {cat.stationCount} {cat.stationCount === 1 ? 'station' : 'stations'}
              </span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-600">
              {cat.name}
            </h2>
            {cat.description ? (
              <p className="mt-1.5 text-sm text-slate-600">{cat.description}</p>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
