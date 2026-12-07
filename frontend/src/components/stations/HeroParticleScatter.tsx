'use client';

import { useEffect, useRef } from 'react';

interface HeroParticleScatterProps {
  containerRef: React.RefObject<HTMLElement | null>;
  isLive?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSpeedX: number;
  baseSpeedY: number;
  radius: number;
  alpha: number;
  color: string;
  kind: 'dot' | 'bar';
  phase: number;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const PALETTE = [
  '249, 107, 7',   // Panorama orange (#f96b07)
  '17, 19, 21',    // Classic ink (#111315)
  '251, 146, 60',  // Warm amber accent
  '113, 113, 122', // Neutral studio slate
];

export function HeroParticleScatter({
  containerRef,
  isLive = false,
}: HeroParticleScatterProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLiveRef = useRef(isLive);

  useEffect(() => {
    isLiveRef.current = isLive;
  }, [isLive]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isTabHidden = document.hidden;

    const pointer = { x: -9999, y: -9999, active: false };
    const particles: Particle[] = [];
    const rings: PulseRing[] = [];

    const buildParticles = (w: number, h: number) => {
      particles.length = 0;
      const count = w < 640 ? 44 : w < 1024 ? 64 : 84;
      for (let i = 0; i < count; i += 1) {
        const color = PALETTE[i % PALETTE.length];
        const isOrange = i % PALETTE.length === 0;
        const speedAngle = Math.random() * Math.PI * 2;
        const speedMag = 0.14 + Math.random() * 0.28;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(speedAngle) * speedMag,
          vy: Math.sin(speedAngle) * speedMag,
          baseSpeedX: Math.cos(speedAngle) * speedMag,
          baseSpeedY: Math.sin(speedAngle) * speedMag,
          radius: isOrange ? 1.8 + Math.random() * 2.2 : 1.3 + Math.random() * 1.8,
          alpha: isOrange ? 0.38 + Math.random() * 0.34 : 0.2 + Math.random() * 0.28,
          color,
          kind: i % 5 === 0 ? 'bar' : 'dot',
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        buildParticles(width, height);
      }
    };

    const drawFrame = (timeMs: number) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const live = isLiveRef.current;
      const t = timeMs * 0.0022;
      const scatterRadius = 135;
      const connectDist = 92;

      // Update particle positions & cursor scatter physics
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!reducedMotion) {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.01 && distSq < scatterRadius * scatterRadius) {
              const dist = Math.sqrt(distSq);
              const force = ((scatterRadius - dist) / scatterRadius) * 1.9;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          const harmonicY = live ? Math.sin(t * 1.6 + p.phase) * 0.22 : 0;
          const targetVx = p.baseSpeedX * (live ? 1.35 : 1);
          const targetVy = p.baseSpeedY * (live ? 1.35 : 1) + harmonicY;

          p.vx += (targetVx - p.vx) * 0.035;
          p.vy += (targetVy - p.vy) * 0.035;

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
          if (p.y < -16) p.y = height + 16;
          if (p.y > height + 16) p.y = -16;
        }
      }

      // Subtle connecting filaments between nearby particles
      ctx.lineWidth = 0.85;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < connectDist * connectDist) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / connectDist) * (live ? 0.16 : 0.1);
            ctx.strokeStyle =
              a.color === PALETTE[0] || b.color === PALETTE[0]
                ? `rgba(249, 107, 7, ${lineAlpha})`
                : `rgba(17, 19, 21, ${lineAlpha * 0.75})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Render particles (dots + subtle acoustic bars)
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const speedBoost = Math.min(0.25, Math.hypot(p.vx, p.vy) * 0.05);
        const alpha = Math.min(0.85, p.alpha + (live ? 0.1 : 0) + speedBoost);
        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;

        if (p.kind === 'bar') {
          const barH = (p.radius * 3.4) + (live ? Math.abs(Math.sin(t * 2 + p.phase)) * 5 : 0);
          ctx.beginPath();
          ctx.roundRect(p.x - 1, p.y - barH / 2, 2.2, barH, 1.1);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Render click/tap scatter pulse rings
      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const ring = rings[i];
        ring.radius += 5.5;
        ring.alpha *= 0.93;
        if (ring.radius >= ring.maxRadius || ring.alpha < 0.02) {
          rings.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(249, 107, 7, ${ring.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      if (!isTabHidden) {
        drawFrame(now);
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updatePointerFromEvent = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerFromEvent(e);
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (cx < 0 || cy < 0 || cx > rect.width || cy > rect.height) return;

      rings.push({ x: cx, y: cy, radius: 8, maxRadius: 150, alpha: 0.42 });

      const burstRadius = 180;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0.01 && distSq < burstRadius * burstRadius) {
          const dist = Math.sqrt(distSq);
          const impulse = ((burstRadius - dist) / burstRadius) * 7.5;
          p.vx += (dx / dist) * impulse;
          p.vy += (dy / dist) * impulse;
        }
      }
    };

    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
    };

    syncSize();
    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => syncSize()) : null;
    resizeObserver?.observe(canvas);
    window.addEventListener('resize', syncSize);
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncSize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    />
  );
}
