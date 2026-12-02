'use client';

import Link from 'next/link';
import { Heart, Loader2, MapPin, Pause, Play, Radio } from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { Badge } from '@/components/ui/badge';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';
import { cn, formatPlayCount } from '@/lib/utils';

interface StationCardProps {
  station: StationCardDTO;
}

const statusConfig: Record<
  StationCardDTO['streamStatus'],
  { label: string; variant: 'live' | 'warn' | 'error' | 'neutral' }
> = {
  ONLINE: { label: 'Live', variant: 'live' },
  CONNECTING: { label: 'Connecting', variant: 'warn' },
  UNSTABLE: { label: 'Unstable', variant: 'warn' },
  OFFLINE: { label: 'Offline', variant: 'error' },
  UNTESTED: { label: 'Untested', variant: 'neutral' },
};

export function StationCard({ station }: StationCardProps) {
  const { currentStation, playbackState, playStation, toggleFavourite, isFavourite } =
    useAudioPreview();

  const isCurrent = currentStation?.id === station.id;
  const isPlaying = isCurrent && playbackState === 'playing';
  const isConnecting = isCurrent && playbackState === 'connecting';
  const fav = isFavourite(station.id);
  const statusMeta = statusConfig[station.streamStatus];
  const primaryCategory = station.categories[0]?.name ?? 'Radio';

  const initials = station.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            {station.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={station.logoUrl}
                alt={`${station.name} logo`}
                className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-base font-bold text-indigo-600 ring-1 ring-indigo-100">
                {initials || <Radio className="h-6 w-6" />}
              </div>
            )}

            <div className="min-w-0">
              <Link
                href={`/station/${station.slug}`}
                className="block truncate text-base font-semibold text-slate-900 group-hover:text-indigo-600"
              >
                {station.name}
              </Link>
              <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  {station.city ? `${station.city.name}, ` : ''}
                  {station.country.name}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavourite(station.id)}
            aria-label={fav ? `Remove ${station.name} from favourites` : `Save ${station.name} to favourites`}
            className={cn(
              'shrink-0 rounded-full p-2 transition cursor-pointer',
              fav
                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
            )}
          >
            <Heart className={cn('h-4 w-4', fav && 'fill-current')} />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Badge variant={statusMeta.variant}>
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                station.streamStatus === 'ONLINE'
                  ? 'bg-emerald-500'
                  : station.streamStatus === 'OFFLINE'
                    ? 'bg-red-500'
                    : 'bg-amber-500'
              )}
            />
            {statusMeta.label}
          </Badge>
          <Badge variant="brand">{primaryCategory}</Badge>
          <Badge variant="neutral">{station.language.name}</Badge>
          {station.isDemoFixture ? (
            <Badge variant="warn">Demo Fixture</Badge>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => playStation(station)}
            aria-label={isPlaying ? `Pause ${station.name}` : `Play ${station.name}`}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition cursor-pointer',
              isPlaying
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            )}
          >
            {isConnecting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
            <span>{isConnecting ? 'Tuning…' : isPlaying ? 'Pause' : 'Listen Live'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>{formatPlayCount(station.playCount)} plays</span>
          <Link
            href={`/station/${station.slug}`}
            className="font-medium text-indigo-600 hover:text-indigo-700"
          >
            Details →
          </Link>
        </div>
      </div>
    </article>
  );
}
