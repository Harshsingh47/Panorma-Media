'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Loader2, Pause, Play, Radio, Volume2, VolumeX, X, AlertCircle } from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { FrequencyWaves } from '@/components/player/FrequencyWaves';

type PlaybackState = 'idle' | 'connecting' | 'playing' | 'paused' | 'error';

interface AudioPreviewContextValue {
  currentStation: StationCardDTO | null;
  playbackState: PlaybackState;
  errorMessage: string | null;
  volume: number;
  isMuted: boolean;
  favourites: string[];
  playStation: (station: StationCardDTO) => void;
  togglePlayPause: () => void;
  stopPlayback: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleFavourite: (stationId: string) => void;
  isFavourite: (stationId: string) => boolean;
}

const AudioPreviewContext = createContext<AudioPreviewContextValue | undefined>(undefined);

const FAVOURITES_STORAGE_KEY = 'airwave_phase1_favourites';
const ACTIVE_STATION_STORAGE_KEY = 'panorma_active_station_v1';

export function Phase1PreviewProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isEmbedRoute = pathname?.startsWith('/embed') ?? false;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentStation, setCurrentStation] = useState<StationCardDTO | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [volume, setVolumeState] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [favourites, setFavourites] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAVOURITES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFavourites(parsed.filter((id): id is string => typeof id === 'string'));
        }
      }
      const savedStation = sessionStorage.getItem(ACTIVE_STATION_STORAGE_KEY);
      if (savedStation) {
        const parsedStation = JSON.parse(savedStation) as StationCardDTO;
        if (parsedStation?.id && parsedStation?.slug) {
          setCurrentStation(parsedStation);
          setPlaybackState('paused');
        }
      }
    } catch {
      // Ignore invalid storage data
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlaying = () => {
      setPlaybackState('playing');
      setErrorMessage(null);
    };
    const onWaiting = () => setPlaybackState('connecting');
    const onPause = () => {
      setPlaybackState((prev) => (prev === 'error' || prev === 'idle' ? prev : 'paused'));
    };
    const onError = () => {
      setPlaybackState('error');
      setErrorMessage(
        'Unable to connect to this stream URL (demo fixture or offline stream). Full HLS & fallback streaming launches in Phase 3.'
      );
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
  }, []);

  const stopPlayback = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    try {
      sessionStorage.removeItem(ACTIVE_STATION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setCurrentStation(null);
    setPlaybackState('idle');
    setErrorMessage(null);
  }, []);

  const playStation = useCallback(
    (station: StationCardDTO) => {
      const audio = audioRef.current;
      if (!audio) return;

      try {
        sessionStorage.setItem(ACTIVE_STATION_STORAGE_KEY, JSON.stringify(station));
      } catch {
        // Ignore storage errors
      }

      const primaryStream = station.streams.find((s) => s.isPrimary) ?? station.streams[0];
      const streamUrl = primaryStream?.resolvedStreamUrl ?? primaryStream?.streamUrl ?? '';

      if (currentStation?.id === station.id && audio.src) {
        if (playbackState === 'playing' || playbackState === 'connecting') {
          audio.pause();
          setPlaybackState('paused');
        } else {
          setPlaybackState('connecting');
          audio.play().catch(() => {
            setPlaybackState('error');
            setErrorMessage('Stream could not be started in browser preview.');
          });
        }
        return;
      }

      setCurrentStation(station);
      setErrorMessage(null);

      if (!streamUrl) {
        setPlaybackState('error');
        setErrorMessage('No stream URL configured for this station.');
        return;
      }

      audio.pause();
      audio.loop = Boolean(station.isDemoFixture);
      audio.src = streamUrl;
      audio.volume = isMuted ? 0 : volume;
      setPlaybackState('connecting');

      audio.play().catch(() => {
        setPlaybackState('error');
        setErrorMessage(
          station.isDemoFixture
            ? 'This seeded demo fixture uses a placeholder stream URL. Add a live MP3/AAC URL in Admin Station Management to test live audio.'
            : 'Stream unavailable or blocked by browser CORS/format rules.'
        );
      });
    },
    [currentStation?.id, isMuted, playbackState, volume]
  );

  const togglePlayPause = useCallback(() => {
    if (!currentStation) return;
    playStation(currentStation);
  }, [currentStation, playStation]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.volume = next ? 0 : volume;
      }
      return next;
    });
  }, [volume]);

  const toggleFavourite = useCallback((stationId: string) => {
    setFavourites((prev) => {
      const exists = prev.includes(stationId);
      const next = exists ? prev.filter((id) => id !== stationId) : [...prev, stationId];
      try {
        localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const isFavourite = useCallback((stationId: string) => favourites.includes(stationId), [favourites]);

  return (
    <AudioPreviewContext.Provider
      value={{
        currentStation,
        playbackState,
        errorMessage,
        volume,
        isMuted,
        favourites,
        playStation,
        togglePlayPause,
        stopPlayback,
        setVolume,
        toggleMute,
        toggleFavourite,
        isFavourite,
      }}
    >
      <audio ref={audioRef} preload="none" playsInline className="hidden" />
      <div className={currentStation && !isEmbedRoute ? 'pb-24' : ''}>{children}</div>

      {currentStation && !isEmbedRoute ? (
        <div
          role="region"
          aria-label="Global radio player"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-800 bg-[#111315] text-white shadow-2xl"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f96b07]/15 text-[#f96b07] ring-1 ring-[#f96b07]/35">
                <Radio className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <Link
                  href={`/station/${currentStation.slug}`}
                  className="block truncate font-display text-sm font-bold text-white hover:text-[#f96b07]"
                >
                  {currentStation.name}
                </Link>
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="truncate">
                    {currentStation.city ? `${currentStation.city.name}, ` : ''}
                    {currentStation.country.name} · {currentStation.language.name}
                  </span>
                  {playbackState === 'playing' && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f96b07]/15 px-2 py-0.5 text-[11px] font-bold text-[#f96b07]">
                      <span className="flex h-2.5 items-end gap-0.5" aria-hidden="true">
                        <span className="h-2.5 w-0.5 rounded-full bg-[#f96b07] animate-eq-1" />
                        <span className="h-2.5 w-0.5 rounded-full bg-white animate-eq-2" />
                        <span className="h-2.5 w-0.5 rounded-full bg-[#f96b07] animate-eq-3" />
                      </span>
                      ON AIR
                    </span>
                  )}
                  {playbackState === 'connecting' && (
                    <span className="text-amber-300">Tuning…</span>
                  )}
                </div>
              </div>
            </div>

            {errorMessage ? (
              <div className="order-3 flex w-full items-center gap-2 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300 lg:order-2 lg:w-auto lg:max-w-md">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="line-clamp-2">{errorMessage}</span>
              </div>
            ) : (
              <div className="order-3 hidden flex-1 items-center justify-center px-6 md:flex lg:order-2">
                <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-1.5">
                  <span className="shrink-0 font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    {playbackState === 'playing' ? 'Signal Wave' : playbackState === 'connecting' ? 'Tuning' : 'Standby'}
                  </span>
                  <FrequencyWaves
                    active={playbackState === 'playing' || playbackState === 'connecting'}
                    muted={isMuted}
                    volume={volume}
                    variant="wave"
                    tone="dark"
                    className="h-8 flex-1"
                  />
                </div>
              </div>
            )}

            <div className="order-2 flex items-center gap-3 lg:order-3">
              <Link
                href={`/station/${currentStation.slug}`}
                className="hidden whitespace-nowrap rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-[#f96b07] hover:text-[#f96b07] sm:inline-flex"
              >
                Station Page →
              </Link>

              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={playbackState === 'playing' ? 'Pause radio' : 'Play radio'}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f96b07] text-white transition hover:bg-[#e05b00] cursor-pointer"
              >
                {playbackState === 'connecting' ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : playbackState === 'playing' ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5 translate-x-0.5" />
                )}
              </button>

              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volume"
                  className="h-1.5 w-20 accent-[#f96b07] cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={stopPlayback}
                aria-label="Close player"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AudioPreviewContext.Provider>
  );
}

export function useAudioPreview() {
  const ctx = useContext(AudioPreviewContext);
  if (!ctx) {
    throw new Error('useAudioPreview must be used inside Phase1PreviewProvider');
  }
  return ctx;
}
