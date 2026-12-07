'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  Pause,
  Play,
  Radio,
  Share2,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';
import { FrequencyWaves } from '@/components/player/FrequencyWaves';
import { HeroParticleScatter } from '@/components/stations/HeroParticleScatter';
import { cn } from '@/lib/utils';

const DEFAULT_DIAL_FREQUENCIES = ['92.7', '96.7', '99.5', '104.3'];
const RULER_TICKS = ['88', '90', '92', '94', '96', '98', '100', '102', '104', '106', '108'];

function resolveStationDialFreq(station: StationCardDTO | undefined, idx: number): string {
  const match = station?.name.match(/\b(8[89]|9\d|10[0-8])\.\d\b/);
  if (match) return match[0];
  return DEFAULT_DIAL_FREQUENCIES[idx] ?? '96.7';
}
const EQ_BANDS = [
  { label: '60', defaultVal: 55 },
  { label: '150', defaultVal: 68 },
  { label: '400', defaultVal: 48 },
  { label: '1K', defaultVal: 62 },
  { label: '2K', defaultVal: 74 },
  { label: '2.4K', defaultVal: 58 },
  { label: '6K', defaultVal: 70 },
  { label: '15K', defaultVal: 60 },
];

export function HeroSearchAndFeatured({
  stations,
}: {
  stations: StationCardDTO[];
}) {
  const {
    currentStation,
    playbackState,
    volume,
    isMuted,
    playStation,
    setVolume,
    toggleMute,
    toggleFavourite,
    isFavourite,
  } = useAudioPreview();

  const heroRef = useRef<HTMLElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [eqEnabled, setEqEnabled] = useState(false);
  const [eqValues, setEqValues] = useState<number[]>(EQ_BANDS.map((b) => b.defaultVal));

  const dialStations = useMemo(() => stations.slice(0, 4), [stations]);

  const activeStation =
    dialStations.find((s) => s.id === currentStation?.id) ??
    dialStations[selectedIndex] ??
    dialStations[0] ??
    null;

  const activeIdx = Math.max(
    0,
    dialStations.findIndex((s) => s.id === activeStation?.id)
  );
  const activeFreq = resolveStationDialFreq(activeStation ?? undefined, activeIdx);
  const needlePct = ((Number(activeFreq) - 88) / (108 - 88)) * 100;

  const isPlayingActive =
    activeStation && currentStation?.id === activeStation.id && playbackState === 'playing';
  const isConnectingActive =
    activeStation && currentStation?.id === activeStation.id && playbackState === 'connecting';
  const isLiveWave = Boolean(isPlayingActive || isConnectingActive);
  const fav = activeStation ? isFavourite(activeStation.id) : false;

  const selectStationAt = (index: number, autoPlay = true) => {
    if (dialStations.length === 0) return;
    const wrapped = (index + dialStations.length) % dialStations.length;
    setSelectedIndex(wrapped);
    const chosen = dialStations[wrapped];
    if (chosen && autoPlay) {
      playStation(chosen);
    }
  };

  const handleTogglePlay = () => {
    if (activeStation) {
      playStation(activeStation);
    }
  };

  return (
    <section ref={heroRef} className="relative overflow-hidden bg-white pb-10">
      {/* Studio Architectural Illustration Background */}
      <div className="pointer-events-none relative mx-auto max-w-[1440px]">
        <div className="relative min-h-[440px] sm:min-h-[480px] lg:min-h-[510px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/radio-studio-classic-modern.jpg"
            alt="Radio hosts broadcasting live inside a classic-modern architectural studio"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-25 sm:opacity-45 lg:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-white/25 lg:via-white/85 lg:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
          <HeroParticleScatter containerRef={heroRef} isLive={isLiveWave} />

          {/* Left Copy Column */}
          <div className="pointer-events-auto relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14">
            <div className="max-w-lg">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-[#f96b07]">
                Feel The Music
              </p>

              <h1 className="mt-2 font-display text-5xl font-black uppercase leading-[0.94] tracking-tight sm:text-6xl lg:text-[64px]">
                <span className="text-[#111315]">LIVE </span>
                <span className="text-outline-dark">RADIO.</span>
                <br />
                <span className="text-outline-dark">REAL </span>
                <span className="text-[#f96b07]">VIBES.</span>
              </h1>

              <p className="mt-5 text-sm leading-relaxed text-[#52565e] sm:text-[15px]">
                Experience the ultimate soundtrack of your day with Panorama Group.
                Broadcasting live 24/7 with handpicked stations, independent hosts,
                and curated streams designed to elevate every moment.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f96b07] px-6 font-display text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_20px_rgba(249,107,7,0.3)] transition hover:bg-[#e05b00] cursor-pointer"
                >
                  {isPlayingActive ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" />
                      Pause Stream
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      Listen Live
                    </>
                  )}
                </button>

                <Link
                  href="/explore"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 font-display text-xs font-bold uppercase tracking-[0.14em] text-[#111315] transition hover:border-[#111315] hover:bg-zinc-50"
                >
                  <Calendar className="h-3.5 w-3.5 text-zinc-600" />
                  Browse Stations
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Classic + Modern Floating FM Tuner & Studio Equalizer Console */}
      <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-6 rounded-2xl border border-zinc-200/90 bg-white/98 p-4 shadow-[0_16px_45px_rgba(17,19,21,0.08)] backdrop-blur-md lg:grid-cols-12 lg:p-5">
          {/* Left: Current Tuned Station Badge */}
          <div className="flex items-center gap-4 border-b border-zinc-100 pb-4 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#111315] text-white shadow-sm">
              {activeStation?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeStation.logoUrl}
                  alt={activeStation.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <Radio className="mx-auto h-5 w-5 text-[#f96b07]" />
                  <span className="mt-0.5 block font-display text-[10px] font-bold tracking-widest text-zinc-300">
                    {activeFreq} FM
                  </span>
                </div>
              )}
              <span className="absolute right-1 top-1 rounded bg-[#f96b07] px-1 py-0.5 text-[8px] font-bold uppercase text-white">
                On Air
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#f96b07]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f96b07] animate-pulse" />
                Live On Air
              </div>
              {activeStation ? (
                <>
                  <Link
                    href={`/station/${activeStation.slug}`}
                    className="mt-0.5 block truncate font-display text-base font-bold text-[#111315] hover:text-[#f96b07]"
                  >
                    {activeStation.name}
                  </Link>
                  <p className="truncate text-xs text-zinc-500">
                    {activeFreq} FM · {activeStation.city?.name ?? activeStation.country.name}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-zinc-400">
                    <button
                      type="button"
                      onClick={() => toggleFavourite(activeStation.id)}
                      aria-label="Toggle favourite"
                      className={cn('transition hover:text-[#f96b07] cursor-pointer', fav && 'text-[#f96b07]')}
                    >
                      <Heart className={cn('h-3.5 w-3.5', fav && 'fill-current')} />
                    </button>
                    <Link
                      href={`/station/${activeStation.slug}`}
                      aria-label="Open station page"
                      className="transition hover:text-[#111315]"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/station/${activeStation.slug}`}
                      className="text-[11px] font-semibold text-zinc-600 hover:text-[#f96b07]"
                    >
                      Station &amp; Ads →
                    </Link>
                  </div>
                </>
              ) : (
                <p className="mt-1 text-sm font-semibold text-zinc-600">Select a station below</p>
              )}
            </div>
          </div>

          {/* Center: Interactive Analog FM Dial (88 - 108 MHz) */}
          <div className="flex flex-col items-center border-b border-zinc-100 pb-4 lg:col-span-5 lg:border-b-0 lg:border-r lg:px-5 lg:pb-0">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => selectStationAt(activeIdx - 1)}
                aria-label="Previous radio station"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition hover:border-[#f96b07] hover:text-[#f96b07] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-xs font-bold uppercase tracking-widest text-zinc-400">
                  FM
                </span>
                <span className="font-display text-4xl font-black tracking-tight text-[#f96b07] sm:text-5xl">
                  {activeFreq}
                </span>
                <span className="font-display text-xs font-bold uppercase tracking-widest text-zinc-400">
                  MHz
                </span>
              </div>

              <button
                type="button"
                onClick={() => selectStationAt(activeIdx + 1)}
                aria-label="Next radio station"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition hover:border-[#f96b07] hover:text-[#f96b07] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Analog Frequency Ruler + Live Frequency Wave */}
            <div className="relative mt-3 w-full max-w-md pt-2">
              {isLiveWave ? (
                <div className="mb-1 flex items-center gap-2 rounded-lg bg-[#fff4ec] px-2.5 py-1">
                  <span className="shrink-0 font-display text-[9px] font-bold uppercase tracking-widest text-[#f96b07]">
                    {isConnectingActive ? 'Tuning' : 'Wave'}
                  </span>
                  <FrequencyWaves
                    active={isLiveWave}
                    muted={isMuted}
                    volume={volume}
                    variant="wave"
                    tone="light"
                    className="h-5 flex-1"
                  />
                </div>
              ) : null}
              <div className="relative h-6 border-b border-zinc-200">
                {/* Active Orange Needle (non-blocking so preset ticks stay clickable) */}
                <div
                  className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 bg-[#f96b07] transition-all duration-300"
                  style={{ left: `${needlePct}%` }}
                >
                  <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#f96b07] shadow-sm" />
                </div>

                {/* Clickable Station Presets on Dial */}
                {dialStations.map((st, idx) => {
                  const freq = resolveStationDialFreq(st, idx);
                  const pct = ((Number(freq) - 88) / (108 - 88)) * 100;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      title={`${st.name} (${freq} MHz)`}
                      onClick={() => selectStationAt(idx)}
                      style={{ left: `${pct}%` }}
                      className={cn(
                        'absolute bottom-0 z-20 h-4 w-3 -translate-x-1/2 cursor-pointer transition',
                        idx === activeIdx
                          ? 'opacity-100'
                          : 'opacity-50 hover:opacity-95'
                      )}
                    >
                      <span className="mx-auto block h-full w-0.5 bg-zinc-500" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-1.5 flex justify-between text-[10px] font-medium text-zinc-400">
                {RULER_TICKS.map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: 8-Band Studio EQ & Volume Bar */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-3 lg:pl-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEqEnabled((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500 hover:text-[#111315] cursor-pointer"
              >
                <SlidersHorizontal className={cn('h-3 w-3', eqEnabled ? 'text-[#f96b07]' : 'text-zinc-400')} />
                {eqEnabled ? 'EQ ON' : 'EQ OFF'}
              </button>
              <span className="text-[10px] font-medium text-zinc-400">
                {dialStations.length} Live Channels
              </span>
            </div>

            <div className="grid grid-cols-8 gap-1.5 pt-1">
              {EQ_BANDS.map((band, i) => {
                const val = eqValues[i] ?? 50;
                return (
                  <div key={band.label} className="flex flex-col items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Adjust ${band.label} Hz EQ band`}
                      onClick={() => {
                        setEqEnabled(true);
                        setEqValues((prev) =>
                          prev.map((v, idx) => (idx === i ? ((v + 20) % 85) + 15 : v))
                        );
                      }}
                      className="relative flex h-9 w-2.5 items-end justify-center rounded-full bg-zinc-100 cursor-pointer"
                    >
                      <span
                        className={cn(
                          'w-full rounded-full transition-all',
                          eqEnabled ? 'bg-[#f96b07]' : 'bg-zinc-400'
                        )}
                        style={{ height: `${val}%` }}
                      />
                    </button>
                    <span className="text-[8px] font-medium text-zinc-400">{band.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="text-zinc-500 hover:text-[#111315] cursor-pointer"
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
                aria-label="Master Volume"
                className="h-1 flex-1 accent-[#111315] cursor-pointer"
              />
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlayingActive ? 'Pause radio' : 'Play radio'}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111315] text-white transition hover:bg-[#f96b07] cursor-pointer"
              >
                {isPlayingActive ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
