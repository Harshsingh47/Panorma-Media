import { fetchActiveCategories, fetchLocationTree } from '@/lib/api-client';
import { RegisterStationForm } from '@/components/stations/RegisterStationForm';
import { EmptyState } from '@/components/ui/empty-state';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Register Your Radio Station',
  description: 'Self-register your online radio station for free Basic listing and manage your station advertisements.',
};

export default async function RegisterStationPage() {
  try {
    const [categories, locations] = await Promise.all([
      fetchActiveCategories(),
      fetchLocationTree(),
    ]);

    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Register Your Radio Station
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Free Basic listing forever. Only verified station owners have permission to upload and manage advertisements for their own station.
          </p>
        </div>

        <RegisterStationForm categories={categories} locations={locations} />
      </div>
    );
  } catch {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Backend Unavailable"
          description="Unable to load registration form metadata from the backend API."
        />
      </div>
    );
  }
}
