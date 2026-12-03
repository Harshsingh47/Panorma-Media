'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface FrequencyWavesProps {
  active: boolean;
  muted?: boolean;
  volume?: number;
  variant?: 'wave' | 'bars';
  tone?: 'dark' | 'light';
  barsCount?: number;
  className?: string;
}

/**
 * Real-time animated radio frequency wave & spectrum visualizer.
 * Uses a GPU-friendly canvas loop for smooth multi-harmonic carrier waves
 * without mutating CORS-restricted cross-origin audio streams.
 */
export function FrequencyWaves({
  active,
  muted = false,
  volume = 0.85,
  variant = 'wave',
  tone = 'dark',
  barsCount = 24,
  className,
}: FrequencyWavesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      const width = canvas.clientWidth || 240;
      const height = canvas.clientHeight || 40;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const t = (now - start) / 1000;
      const effectiveAmp = active ? (muted ? 0.12 : Math.max(0.28, volume)) : 0.06;

      if (variant === 'bars') {
        const gap = 3;
        const barWidth = Math.max(2, (width - gap * (barsCount - 1)) / barsCount);
        const maxBarHeight = height - 4;

        for (let i = 0; i < barsCount; i += 1) {
          const norm = i / Math.max(1, barsCount - 1);
          const envelope = Math.sin(norm * Math.PI);
          const wave =
            0.5 +
            0.3 * Math.sin(t * 7.2 + i * 0.55) +
            0.2 * Math.cos(t * 11.4 - i * 0.9);
          const level = active
            ? Math.max(0.14, Math.min(1, wave * (0.45 + 0.55 * envelope) * effectiveAmp))
            : 0.12;
          const barH = Math.max(3, level * maxBarHeight);
          const x = i * (barWidth + gap);
          const y = height - barH;

          ctx.fillStyle =
            i % 3 === 0
              ? '#f96b07'
              : tone === 'dark'
                ? 'rgba(255,255,255,0.78)'
                : 'rgba(17,19,21,0.75)';

          const radius = Math.min(barWidth / 2, 3);
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barH, [radius, radius, 1, 1]);
          ctx.fill();
        }
      } else {
        const midY = height / 2;
        const amp = (height * 0.36) * effectiveAmp;

        // Subtle baseline
        ctx.strokeStyle =
          tone === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(17,19,21,0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, midY);
        ctx.lineTo(width, midY);
        ctx.stroke();

        // Secondary harmonic wave
        ctx.strokeStyle =
          tone === 'dark' ? 'rgba(255,255,255,0.42)' : 'rgba(17,19,21,0.32)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const p = x / width;
          const env = Math.sin(p * Math.PI);
          const y =
            midY +
            Math.sin(p * Math.PI * 6 - t * 6.5) *
              Math.cos(p * Math.PI * 2 + t * 2.1) *
              amp *
              0.75 *
              env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Primary signal orange carrier frequency wave
        ctx.strokeStyle = '#f96b07';
        ctx.lineWidth = 2.25;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const p = x / width;
          const env = Math.sin(p * Math.PI);
          const y =
            midY +
            (Math.sin(p * Math.PI * 9 + t * 8.5) * 0.65 +
              Math.sin(p * Math.PI * 15 - t * 11.2) * 0.35) *
              amp *
              env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.restore();

      if (active) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [active, muted, volume, variant, tone, barsCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('block h-9 w-full', className)}
    />
  );
}
