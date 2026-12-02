'use client';

import { useState } from 'react';
import { Check, Heart, Loader2, Pause, Play, Share2 } from 'lucide-react';
import { StationCardDTO } from '@/types/station';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';

export function StationDetailActions({ station }: { station: StationCardDTO }) {
  const { currentStation, playbackState, playStation, toggleFavourite, isFavourite } =
    useAudioPreview();
  const [copied, setCopied] = useState(false);

  const isCurrent = currentStation?.id === station.id;
  const isPlaying = isCurrent && playbackState === 'playing';
  const isConnecting = isCurrent && playbackState === 'connecting';
  const fav = isFavourite(station.id);

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({
          title: station.name,
          text: station.tagline ?? `Listen live to ${station.name} on Panorma Media`,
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

  return (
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
    </div>
  );
}
