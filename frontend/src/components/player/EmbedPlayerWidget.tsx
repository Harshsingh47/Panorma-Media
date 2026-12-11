'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Loader2, Pause, Play, Radio, Volume2, VolumeX } from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { FrequencyWaves } from '@/components/player/FrequencyWaves';
import { cn } from '@/lib/utils';

interface EmbedPlayerWidgetProps {
  station: StationCardDTO;
  theme?: 'dark' | 'light';
}

export function EmbedPlayerWidget({ station, theme = 'dark' }: EmbedPlayerWidgetProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'playing' | 'paused' | 'error'>('idle');
  const [streamIndex, setStreamIndex] = useState(0);
  const [muted, setMuted] = useState(false);

  const streams = station.streams.length > 0 ? station.streams : [];
  const activeStream = streams[streamIndex] ?? streams[0] ?? null;
  const streamUrl = activeStream ? activeStream.resolvedStreamUrl || activeStream.streamUrl : null;
  const isDark = theme !== 'light';

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlaying = () => setStatus('playing');
    const onWaiting = () => setStatus('connecting');
    const onPause = () => setStatus((prev) => (prev === 'error' ? prev : 'paused'));
    const onError = () => {
      if (streamIndex + 1 < streams.length) {
        setStreamIndex((idx) => idx + 1);
      } else {
        setStatus('error');
      }
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, [streamIndex, streams.length]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !streamUrl) return;

    if (status === 'playing' || status === 'connecting') {
      audio.pause();
      return;
    }

    setStatus('connecting');
    if (audio.src !== streamUrl) {
      audio.src = streamUrl;
    }
    audio.muted = muted;
    audio.play().catch(() => {
      setStatus('error');
    });
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
  };

  return (
    <div
      className={cn(
        'flex w-full items-center justify-between gap-4 rounded-2xl border p-4 shadow-sm',
        isDark
          ? 'border-zinc-800 bg-[#111315] text-white'
          : 'border-zinc-200 bg-white text-[#111315]'
      )}
    >
      <audio ref={audioRef} preload="none" playsInline className="hidden" />

      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div
          className={cn(
            'relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border',
            isDark ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-200 bg-zinc-100'
          )}
        >
          {station.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={station.logoUrl} alt={station.name} className="h-full w-full object-cover" />
          ) : (
            <Radio className="h-6 w-6 text-[#f96b07]" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f96b07]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f96b07]">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full bg-[#f96b07]',
                  status === 'playing' && 'animate-pulse'
                )}
              />
              {status === 'playing'
                ? 'On Air'
                : status === 'connecting'
                  ? 'Tuning'
                  : status === 'error'
                    ? 'Offline'
                    : 'Live Radio'}
            </span>
            {activeStream ? (
              <span className={cn('text-[10px] font-semibold', isDark ? 'text-zinc-400' : 'text-zinc-500')}>
                {activeStream.format}
                {activeStream.bitrateKbps ? ` · ${activeStream.bitrateKbps}k` : ''}
              </span>
            ) : null}
          </div>

          <h1 className="mt-1 truncate font-display text-sm font-extrabold sm:text-base">
            {station.name}
          </h1>

          <div className="mt-1 flex items-center gap-2">
            <p className={cn('truncate text-xs', isDark ? 'text-zinc-400' : 'text-zinc-500')}>
              {[station.city?.name, station.country.name, station.language.name]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>
      </div>

      <div className="hidden w-28 sm:block">
        <FrequencyWaves
          active={status === 'playing' || status === 'connecting'}
          muted={muted}
          volume={0.8}
          variant="bars"
          tone={isDark ? 'dark' : 'light'}
          barsCount={12}
          className="h-8 w-full"
        />
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer',
              isDark
                ? 'border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white'
                : 'border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-[#111315]'
            )}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={togglePlay}
            disabled={!streamUrl}
            aria-label={status === 'playing' ? `Pause ${station.name}` : `Play ${station.name}`}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f96b07] text-white shadow-md transition hover:bg-[#e05b00] disabled:opacity-50 cursor-pointer"
          >
            {status === 'connecting' ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : status === 'playing' ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 translate-x-0.5 fill-current" />
            )}
          </button>
        </div>

        <a
          href={`/station/${station.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider transition',
            isDark ? 'text-zinc-400 hover:text-[#f96b07]' : 'text-zinc-500 hover:text-[#f96b07]'
          )}
        >
          Panorama Group
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>
    </div>
  );
}
