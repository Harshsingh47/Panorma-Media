import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, Globe, Mail, MapPin, Megaphone, Phone, Radio } from 'lucide-react';
import { fetchStationBySlug } from '@/lib/api-client';
import { StationDetailActions } from '@/components/stations/StationDetailActions';
import { StationCard } from '@/components/stations/StationCard';
import { AdBanner } from '@/components/ads/AdBanner';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatPlayCount } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchStationBySlug(slug).catch(() => null);
  if (!result) {
    return { title: 'Station Not Found' };
  }
  const { station } = result;
  return {
    title: `${station.name} — Listen Live Online`,
    description: station.tagline ?? station.description.slice(0, 155),
    alternates: { canonical: `/station/${station.slug}` },
    openGraph: {
      title: `${station.name} | Panorama Group`,
      description: station.tagline ?? station.description.slice(0, 155),
      type: 'website',
    },
  };
}

export default async function StationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieHeader = (await cookies()).toString();
  const result = await fetchStationBySlug(slug, cookieHeader).catch(() => null);

  if (!result) {
    notFound();
  }

  const { station, related, ads, isOwnedByCurrentUser } = result;
  const primaryStream = station.streams.find((s) => s.isPrimary) ?? station.streams[0];

  return (
    <div className="pb-16">
      {/* Classic-Modern Studio Banner */}
      <section className="bg-[#111315] text-white border-b border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-5">
              <div className="font-display flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#f96b07]/15 text-3xl font-bold text-[#f96b07] ring-1 ring-[#f96b07]/40 sm:h-24 sm:w-24">
                {station.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={station.streamStatus === 'ONLINE' ? 'live' : 'warn'}>
                    {station.streamStatus}
                  </Badge>
                  <Badge variant="dark">{station.language.name}</Badge>
                  {station.isDemoFixture ? <Badge variant="warn">Demo Fixture</Badge> : null}
                </div>

                <h1 className="font-display mt-3 text-3xl font-bold uppercase tracking-tight sm:text-4xl">
                  {station.name}
                </h1>
                {station.tagline ? (
                  <p className="mt-1.5 text-base text-zinc-300">{station.tagline}</p>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#f96b07]" />
                    {[station.city?.name, station.state?.name, station.country.name]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                  <span>{formatPlayCount(station.playCount)} total plays</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
            <StationDetailActions station={station} />
            {isOwnedByCurrentUser ? (
              <Link
                href={`/station/${station.slug}/ads`}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#f96b07]/50 bg-[#f96b07]/15 px-5 text-sm font-semibold text-[#ff9f5a] transition hover:bg-[#f96b07]/25"
              >
                <Megaphone className="h-4 w-4" />
                Manage My Station Ads
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {ads?.topBanner ? (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdBanner ad={ads.topBanner} variant="leaderboard" />
        </div>
      ) : null}

      <div className="mx-auto mt-8 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Main Column */}
        <div className="space-y-8 lg:col-span-8">
          {ads?.belowPlayer ? (
            <AdBanner ad={ads.belowPlayer} variant="inline" />
          ) : null}

          {(() => {
            const extraAds = (ads?.stationAds ?? []).filter(
              (a) =>
                a.id !== ads?.belowPlayer?.id &&
                a.id !== ads?.sidebar?.id &&
                a.id !== ads?.topBanner?.id &&
                a.id !== ads?.bottomBanner?.id
            );
            return extraAds.length > 0 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Station Sponsors &amp; Media Ads</h2>
                {extraAds.map((extraAd) => (
                  <AdBanner key={extraAd.id} ad={extraAd} variant="inline" />
                ))}
              </div>
            ) : null;
          })()}

          <Card>
            <CardContent className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">About {station.name}</h2>
              <p className="leading-relaxed text-slate-600">{station.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {station.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/explore?category=${encodeURIComponent(cat.slug)}`}
                    className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                  >
                    #{cat.name}
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Program Schedule Card */}
          <Card>
            <CardContent>
              <div className="flex items-center gap-2 text-slate-900">
                <Calendar className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-bold">Program Schedule</h2>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                24/7 continuous live stream. Station owners can publish weekly show timetables starting in Phase 5.
              </p>
            </CardContent>
          </Card>

          {/* Related Stations */}
          {related.length > 0 ? (
            <div>
              <h2 className="text-xl font-bold text-slate-900">Related Radio Stations</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {related.map((rel) => (
                  <StationCard key={rel.id} station={rel} />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <Card>
            <CardContent className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Stream &amp; Contact Details
              </h3>

              {primaryStream ? (
                <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <Radio className="h-3.5 w-3.5 text-indigo-600" />
                      Stream Format
                    </span>
                    <span>
                      {primaryStream.format}
                      {primaryStream.bitrateKbps ? ` · ${primaryStream.bitrateKbps} kbps` : ''}
                    </span>
                  </div>
                </div>
              ) : null}

              <ul className="space-y-2.5 text-sm text-slate-600">
                {station.websiteUrl ? (
                  <li className="flex items-center gap-2.5">
                    <Globe className="h-4 w-4 shrink-0 text-slate-400" />
                    <a
                      href={station.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate text-indigo-600 hover:underline"
                    >
                      Official Website
                    </a>
                  </li>
                ) : null}
                {station.contactEmail ? (
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{station.contactEmail}</span>
                  </li>
                ) : null}
                {station.contactPhone ? (
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>{station.contactPhone}</span>
                  </li>
                ) : null}
              </ul>
            </CardContent>
          </Card>

          {ads?.sidebar ? (
            <AdBanner ad={ads.sidebar} variant="sidebar" />
          ) : isOwnedByCurrentUser ? (
            <Card className="bg-slate-900 text-white border-slate-800">
              <CardContent className="space-y-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                  Owner Ad Placement
                </span>
                <h3 className="text-base font-bold">Promote on {station.name}</h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  Add a banner, image, or video advertisement tailored for this station&apos;s listeners.
                </p>
                <Link
                  href={`/station/${station.slug}/ads`}
                  className="inline-flex h-9 items-center rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Manage Station Ads
                </Link>
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>

      {ads?.bottomBanner ? (
        <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdBanner ad={ads.bottomBanner} variant="leaderboard" />
        </div>
      ) : null}
    </div>
  );
}
