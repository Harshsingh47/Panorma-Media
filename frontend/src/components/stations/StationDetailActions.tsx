'use client';

import { useState } from 'react';
import { Check, Code2, Copy, Heart, Loader2, Pause, Play, Share2, X } from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';
import { FrequencyWaves } from '@/components/player/FrequencyWaves';

export function StationDetailActions({ station }: { station: StationCardDTO }) {
  const { currentStation, playbackState, isMuted, volume, playStation, toggleFavourite, isFavourite } =
    useAudioPreview();
  const [copied, setCopied] = useState(false);
  const [embedOpen, setEmbedOpen] = useState(false);
  const [embedTheme, setEmbedTheme] = useState<'dark' | 'light'>('dark');
  const [embedCopied, setEmbedCopied] = useState(false);

  const isCurrent = currentStation?.id === station.id;
  const isPlaying = isCurrent && playbackState === 'playing';
  const isConnecting = isCurrent && playbackState === 'connecting';
  const fav = isFavourite(station.id);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://panorma-media.vercel.app';
  const embedSrc = `${origin}/embed/${station.slug}?theme=${embedTheme}`;
  const embedHtml = `<iframe src="${embedSrc}" width="100%" height="132" style="border:0;border-radius:16px;overflow:hidden;" allow="autoplay" loading="lazy" title="${station.name} — Panorama Group Live Radio"></iframe>`;

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({
          title: station.name,
          text: station.tagline ?? `Listen live to ${station.name} on Panorama Group`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User cancelled native share sheet
    }
  };

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard?.writeText(embedHtml);
      setEmbedCopied(true);
      setTimeout(() => setEmbedCopied(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => playStation(station)}
          className="font-display inline-flex h-12 items-center gap-2.5 rounded-full bg-[#f96b07] px-6 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-md transition hover:bg-[#e05b00] cursor-pointer"
        >
          {isConnecting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isPlaying ? (
            <Pause className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5 fill-current" />
          )}
          {isConnecting ? 'Connecting…' : isPlaying ? 'Pause Live Stream' : 'Play Live Radio'}
        </button>

        <button
          type="button"
          onClick={() => toggleFavourite(station.id)}
          className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-5 text-sm font-medium text-white transition hover:bg-slate-700 cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />
          {fav ? 'Saved to Favourites' : 'Save Favourite'}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-5 text-sm font-medium text-white transition hover:bg-slate-700 cursor-pointer"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
          {copied ? 'Link Copied' : 'Share Station'}
        </button>

        <button
          type="button"
          onClick={() => setEmbedOpen((open) => !open)}
          aria-expanded={embedOpen}
          className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-5 text-sm font-medium text-white transition hover:border-[#f96b07] hover:bg-slate-700 cursor-pointer"
        >
          <Code2 className="h-4 w-4 text-[#f96b07]" />
          Embed Player
        </button>

        {isPlaying || isConnecting ? (
          <div className="flex h-12 min-w-[200px] items-center gap-3 rounded-full border border-[#f96b07]/40 bg-zinc-900/90 px-4">
            <span className="shrink-0 font-display text-[10px] font-bold uppercase tracking-widest text-[#f96b07]">
              {isConnecting ? 'Tuning' : 'Live Wave'}
            </span>
            <FrequencyWaves
              active={isPlaying || isConnecting}
              muted={isMuted}
              volume={volume}
              variant="bars"
              tone="dark"
              barsCount={16}
              className="h-6 w-28"
            />
          </div>
        ) : null}
      </div>

      {embedOpen ? (
        <div className="rounded-2xl border border-zinc-700 bg-zinc-900/95 p-5 text-white shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                Embed {station.name} on Your Website
              </h3>
              <p className="text-xs text-zinc-400">
                Paste this iframe widget into any website, blog, or portal.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full border border-zinc-700 bg-zinc-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setEmbedTheme('dark')}
                  className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                    embedTheme === 'dark' ? 'bg-[#f96b07] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => setEmbedTheme('light')}
                  className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                    embedTheme === 'light' ? 'bg-white text-[#111315]' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Light
                </button>
              </div>
              <button
                type="button"
                onClick={() => setEmbedOpen(false)}
                aria-label="Close embed dialog"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/60 p-2">
            <iframe
              src={`/embed/${station.slug}?theme=${embedTheme}`}
              width="100%"
              height="120"
              style={{ border: 0 }}
              title={`${station.name} embed preview`}
            />
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="flex-1 overflow-x-auto whitespace-nowrap rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-300">
              {embedHtml}
            </code>
            <button
              type="button"
              onClick={handleCopyEmbed}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#f96b07] px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#e05b00] cursor-pointer"
            >
              {embedCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {embedCopied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
