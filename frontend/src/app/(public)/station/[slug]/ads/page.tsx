import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock, Radio } from 'lucide-react';
import {
  fetchCurrentUser,
  fetchStationAds,
  fetchStationBySlug,
} from '@/lib/api-client';
import { StationAdManager } from '@/components/stations/StationAdManager';
import { Card, CardContent } from '@/components/ui/card';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Manage Station Advertisements',
};

export default async function StationAdsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieHeader = (await cookies()).toString();

  const [result, currentUser] = await Promise.all([
    fetchStationBySlug(slug, cookieHeader).catch(() => null),
    fetchCurrentUser(cookieHeader),
  ]);

  if (!result) {
    notFound();
  }

  const isOwner = Boolean(
    currentUser?.ownedStations.some((s) => s.id === result.station.id)
  );

  if (!isOwner) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <Card>
          <CardContent className="space-y-5 p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Station Owner Permission Required
            </h1>
            <p className="text-sm text-slate-600">
              Only the registered owner of <strong>{result.station.name}</strong> has permission to add or manage advertisements on this station.
            </p>
            {currentUser ? (
              <p className="text-xs text-slate-500">
                Currently signed in as <strong>{currentUser.email}</strong> ({currentUser.role}), which does not own {result.station.name}.
              </p>
            ) : null}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Sign In as Station Owner
              </Link>
              <Link
                href="/register-station"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Radio className="h-4 w-4 text-indigo-600" />
                Register Your Own Station
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ads = await fetchStationAds(result.station.id, cookieHeader).catch(() => []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <StationAdManager station={result.station} initialAds={ads} />
    </div>
  );
}
