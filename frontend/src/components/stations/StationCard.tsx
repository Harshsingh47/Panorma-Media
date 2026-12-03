'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Loader2, MapPin, Pause, Play, Radio } from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { Badge } from '@/components/ui/badge';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';
import { FrequencyWaves } from '@/components/player/FrequencyWaves';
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
  const router = useRouter();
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

  const stationHref = `/station/${station.slug}`;

  return (
    <article
      onClick={() => router.push(stationHref)}
      className={cn(
        'group flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-5 shadow-[0_2px_12px_rgba(17,19,21,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-lg',
        isPlaying || isConnecting
          ? 'border-[#f96b07] ring-2 ring-[#f96b07]/20'
          : 'border-zinc-200 hover:border-[#f96b07]/50'
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            {station.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={station.logoUrl}
                alt={`${station.name} logo`}
                className="h-14 w-14 shrink-0 rounded-xl border border-zinc-100 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#111315] font-display text-lg font-bold tracking-wider text-[#f96b07]">
                {initials || <Radio className="h-6 w-6" />}
              </div>
            )}

            <div className="min-w-0">
              <Link
                href={stationHref}
                onClick={(e) => e.stopPropagation()}
                className="block truncate font-display text-base font-bold tracking-tight text-[#111315] group-hover:text-[#f96b07]"
              >
                {station.name}
              </Link>
              <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-zinc-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f96b07]" />
                <span className="truncate">
                  {station.city ? `${station.city.name}, ` : ''}
                  {station.country.name}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavourite(station.id);
            }}
            aria-label={fav ? `Remove ${station.name} from favourites` : `Save ${station.name} to favourites`}
            className={cn(
              'shrink-0 rounded-full p-2 transition cursor-pointer',
              fav
                ? 'bg-[#fff4ec] text-[#f96b07] hover:bg-[#ffe8d6]'
                : 'text-zinc-400 hover:bg-zinc-100 hover:text-[#111315]'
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
            <Badge variant="warn">Demo</Badge>
          ) : null}
        </div>

        {isPlaying || isConnecting ? (
          <div className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-[#f96b07]/25 bg-[#fff4ec] px-3 py-1.5">
            <span className="shrink-0 font-display text-[10px] font-bold uppercase tracking-wider text-[#f96b07]">
              {isConnecting ? 'Tuning' : 'Playing'}
            </span>
            <FrequencyWaves
              active={isPlaying || isConnecting}
              variant="wave"
              tone="light"
              className="h-6 flex-1"
            />
          </div>
        ) : null}
      </div>

      <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3.5">
        <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500">
          <span>{formatPlayCount(station.playCount)} plays</span>
          <span>
            {station.streams[0]?.format ?? 'MP3'}
            {station.streams[0]?.bitrateKbps ? ` · ${station.streams[0].bitrateKbps}k` : ''}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playStation(station);
            }}
            aria-label={isPlaying ? `Pause ${station.name}` : `Play ${station.name}`}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 font-display text-xs font-bold uppercase tracking-wider transition cursor-pointer',
              isPlaying
                ? 'bg-[#111315] text-white hover:bg-zinc-800'
                : 'bg-[#f96b07] text-white hover:bg-[#e05b00]'
            )}
          >
            {isConnecting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            <span>{isConnecting ? 'Tuning…' : isPlaying ? 'Pause' : 'Listen Live'}</span>
          </button>

          <Link
            href={stationHref}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-[#111315] transition hover:border-[#f96b07] hover:bg-[#fff4ec] hover:text-[#f96b07]"
          >
            Station →
          </Link>
        </div>
      </div>
    </article>
  );
}
