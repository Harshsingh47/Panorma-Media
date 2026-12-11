'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Megaphone, Menu, Radio, Search, UserCheck, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/auth/AuthContext';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/explore', label: 'Stations' },
  { href: '/categories', label: 'Genres' },
  { href: '/locations', label: 'Locations' },
  { href: '/pricing', label: 'Plans' },
  { href: '/register-station', label: 'Register' },
  { href: '/contact', label: 'Contact' },
];

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { currentStation, playbackState } = useAudioPreview();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
    setMobileOpen(false);
    setSearchOpen(false);
  };

  const firstOwnedStation = user?.ownedStations[0];
  const onAirName = currentStation?.name ?? 'BIG 92.7 FM';
  const onAirHref = `/station/${currentStation?.slug ?? 'big-927-fm'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
      {/* Classic Top On-Air Broadcast Strip */}
      <div className="border-b border-zinc-100 bg-zinc-50/90">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-[11px] sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-zinc-600">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#fff4ec] text-[#f96b07]">
              <Radio className="h-3 w-3" />
            </span>
            <span className="font-semibold uppercase tracking-wider text-zinc-400">On Air:</span>
            <Link
              href={onAirHref}
              className="truncate font-bold uppercase tracking-wide text-[#111315] hover:text-[#f96b07]"
            >
              {onAirName}
            </Link>
            <span className="hidden items-end gap-0.5 sm:inline-flex" aria-hidden="true">
              <span
                className={cn(
                  'h-2.5 w-0.5 rounded-full bg-zinc-400',
                  playbackState === 'playing' && 'bg-[#f96b07] animate-eq-1'
                )}
              />
              <span
                className={cn(
                  'h-3.5 w-0.5 rounded-full bg-zinc-500',
                  playbackState === 'playing' && 'bg-[#f96b07] animate-eq-2'
                )}
              />
              <span
                className={cn(
                  'h-2 w-0.5 rounded-full bg-zinc-400',
                  playbackState === 'playing' && 'bg-[#f96b07] animate-eq-3'
                )}
              />
              <span
                className={cn(
                  'h-3 w-0.5 rounded-full bg-zinc-500',
                  playbackState === 'playing' && 'bg-[#f96b07] animate-eq-1'
                )}
              />
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-medium text-zinc-500">
            <Link href="/about" className="hidden hover:text-[#111315] sm:inline">
              About
            </Link>
            <Link href="/admin/stations" className="hover:text-[#111315]">
              Admin
            </Link>
            {!user ? (
              <Link href="/login" className="font-semibold text-[#f96b07] hover:underline">
                Owner Login
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main Clean Navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/panorama-group-logo.png"
            alt="Panorama Group"
            className="h-11 w-11 shrink-0 rounded-lg object-contain"
          />
          <div className="hidden leading-none sm:block">
            <span className="font-display text-lg font-black uppercase tracking-tight text-[#111315]">
              PANORAMA <span className="text-[#f96b07]">GROUP</span>
            </span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.3em] text-zinc-500">
              ONLINE RADIO
            </span>
          </div>
          <span className="hidden items-center gap-0.5 pl-1 xl:flex" aria-hidden="true">
            <span className="h-2.5 w-0.5 rounded-full bg-[#111315]" />
            <span className="h-4 w-0.5 rounded-full bg-[#f96b07]" />
            <span className="h-3 w-0.5 rounded-full bg-[#111315]" />
            <span className="h-5 w-0.5 rounded-full bg-[#111315]" />
            <span className="h-2.5 w-0.5 rounded-full bg-[#f96b07]" />
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] transition-all',
                  active
                    ? 'border border-[#111315] bg-white text-[#111315] shadow-xs'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#111315]'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {searchOpen ? (
            <form onSubmit={handleSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                autoFocus
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={() => {
                  if (!searchQuery) setSearchOpen(false);
                }}
                placeholder="Search stations..."
                aria-label="Search radio stations"
                className="h-9 w-44 rounded-full border border-zinc-200 bg-zinc-50 pl-8 pr-3 text-xs text-[#111315] placeholder:text-zinc-400 focus:border-[#f96b07] focus:bg-white focus:outline-none"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search stations"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-[#111315] cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              {firstOwnedStation ? (
                <Link
                  href={`/station/${firstOwnedStation.slug}/ads`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#fff4ec] px-3.5 text-xs font-bold text-[#d95600] ring-1 ring-[#f96b07]/25 hover:bg-[#ffe8d6]"
                >
                  <Megaphone className="h-3.5 w-3.5" />
                  My Ads
                </Link>
              ) : null}

              <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-100 px-3 text-xs font-semibold text-[#111315]">
                <UserCheck className="h-3.5 w-3.5 text-[#f96b07]" />
                {user.fullName.split(' ')[0]}
              </span>

              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-[#111315] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/explore"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111315] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#f96b07]"
            >
              <Radio className="h-3.5 w-3.5 text-[#f96b07]" />
              Listen Live
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          className="rounded-xl p-2 text-[#111315] hover:bg-zinc-100 lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stations, genres, cities..."
              aria-label="Search radio stations"
              className="h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm text-[#111315] focus:border-[#f96b07] focus:bg-white focus:outline-none"
            />
          </form>
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#111315] hover:bg-zinc-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 flex gap-2 border-t border-zinc-100 pt-3">
              {user ? (
                <>
                  {firstOwnedStation ? (
                    <Link
                      href={`/station/${firstOwnedStation.slug}/ads`}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-full bg-[#f96b07] py-2 text-center text-sm font-semibold text-white"
                    >
                      My Station Ads
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="flex-1 rounded-full border border-zinc-200 py-2 text-center text-sm font-medium text-[#111315]"
                  >
                    Logout ({user.fullName.split(' ')[0]})
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/register-station"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full border border-zinc-200 py-2 text-center text-sm font-medium text-[#111315]"
                  >
                    Register Station
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full bg-[#111315] py-2 text-center text-sm font-semibold text-white"
                  >
                    Owner Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
