'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Film, Megaphone } from 'lucide-react';
import { AdvertisementDTO } from '@/types/ad';
import { cn } from '@/lib/utils';

interface AdBannerProps {
  ad: AdvertisementDTO | null | undefined;
  variant?: 'leaderboard' | 'inline' | 'sidebar';
  className?: string;
}

const accentStyles: Record<string, { box: string; badge: string; button: string }> = {
  indigo: {
    box: 'border-indigo-200 bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 text-white',
    badge: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/30',
    button: 'bg-indigo-500 text-white hover:bg-indigo-400',
  },
  emerald: {
    box: 'border-emerald-200 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
    button: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
  },
  amber: {
    box: 'border-amber-200 bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 text-white',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
    button: 'bg-amber-400 text-slate-950 hover:bg-amber-300',
  },
  slate: {
    box: 'border-slate-200 bg-white text-slate-900',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
    button: 'bg-slate-900 text-white hover:bg-slate-800',
  },
};

export function AdBanner({ ad, variant = 'leaderboard', className }: AdBannerProps) {
  const trackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!ad || trackedRef.current === ad.id) return;
    trackedRef.current = ad.id;
    fetch(`/api/advertisements/${ad.id}/impression`, { method: 'POST' }).catch(() => {});
  }, [ad]);

  if (!ad) return null;

  const theme = accentStyles[ad.accentColor] ?? accentStyles.indigo;
  const isLight = ad.accentColor === 'slate';
  const isInternal = ad.destinationUrl.startsWith('/');
  const hasMedia = Boolean(ad.imageUrl);
  const isVideo = ad.mediaType === 'VIDEO' && hasMedia;
  const isImageShowcase = ad.mediaType === 'IMAGE' && hasMedia;

  const handleClick = () => {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(`/api/advertisements/${ad.id}/click`);
    } else {
      fetch(`/api/advertisements/${ad.id}/click`, { method: 'POST', keepalive: true }).catch(() => {});
    }
  };

  const ctaContent = (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition shadow-xs',
        theme.button
      )}
    >
      {ad.ctaLabel}
      <ArrowUpRight className="h-3.5 w-3.5" />
    </span>
  );

  const actionLink = isInternal ? (
    <Link href={ad.destinationUrl} onClick={handleClick}>
      {ctaContent}
    </Link>
  ) : (
    <a
      href={ad.destinationUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={handleClick}
    >
      {ctaContent}
    </a>
  );

  // Rich Video or Full Image Ad Layout
  if (isVideo || isImageShowcase || variant === 'sidebar') {
    return (
      <aside
        aria-label="Sponsored advertisement"
        className={cn(
          'overflow-hidden rounded-2xl border p-5 shadow-xs transition hover:shadow-md',
          theme.box,
          className
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              theme.badge
            )}
          >
            {isVideo ? <Film className="h-3 w-3" /> : <Megaphone className="h-3 w-3" />}
            {ad.badgeText || 'Sponsored'}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-slate-400">
            {ad.mediaType} Ad
          </span>
        </div>

        {isVideo && ad.imageUrl ? (
          <video
            src={ad.imageUrl}
            controls
            autoPlay
            muted
            loop
            playsInline
            className="mt-4 max-h-72 w-full rounded-xl bg-black object-cover"
          />
        ) : ad.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ad.imageUrl}
            alt={ad.title}
            className={cn(
              'mt-4 w-full rounded-xl object-cover',
              variant === 'sidebar' ? 'h-40' : 'max-h-64'
            )}
          />
        ) : null}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-base font-bold leading-snug">{ad.title}</h3>
            {ad.description ? (
              <p
                className={cn(
                  'mt-1.5 text-xs leading-relaxed',
                  isLight ? 'text-slate-600' : 'text-slate-300'
                )}
              >
                {ad.description}
              </p>
            ) : null}
          </div>
          <div className="shrink-0">{actionLink}</div>
        </div>
      </aside>
    );
  }

  // Standard Leaderboard / Inline Banner Layout
  return (
    <div
      aria-label="Sponsored advertisement"
      className={cn(
        'flex flex-col justify-between gap-4 rounded-2xl border px-5 py-4 shadow-xs transition hover:shadow-md sm:flex-row sm:items-center',
        theme.box,
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        {ad.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ad.imageUrl}
            alt={ad.title}
            className="h-14 w-28 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div
            className={cn(
              'hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:flex',
              isLight ? 'bg-indigo-50 text-indigo-600' : 'bg-white/10 text-white'
            )}
          >
            <Megaphone className="h-5 w-5" />
          </div>
        )}

        <div className="min-w-0">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
              theme.badge
            )}
          >
            {ad.badgeText || 'Sponsored'}
          </span>
          <h3 className="mt-1 truncate text-sm font-bold sm:text-base">{ad.title}</h3>
          {ad.description ? (
            <p className={cn('truncate text-xs', isLight ? 'text-slate-600' : 'text-slate-300')}>
              {ad.description}
            </p>
          ) : null}
        </div>
      </div>

      <div>{actionLink}</div>
    </div>
  );
}
