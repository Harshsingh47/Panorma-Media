import Link from 'next/link';

export function PublicFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/panorama-group-logo.png"
                alt="Panorama Group"
                className="h-12 w-12 shrink-0 rounded-xl border border-zinc-100 bg-white p-0.5 object-contain"
              />
              <div className="leading-none">
                <span className="font-display text-lg font-black uppercase tracking-tight text-[#111315]">
                  PANORAMA <span className="text-[#f96b07]">GROUP</span>
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.28em] text-zinc-400">
                  ONLINE RADIO
                </span>
              </div>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-500">
              Classic broadcast elegance meets modern live streaming. Explore live stations, tune across FM-inspired dials, and empower independent broadcasters.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111315]">
              Discover
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li><Link href="/explore" className="hover:text-[#f96b07]">Explore Stations</Link></li>
              <li><Link href="/categories" className="hover:text-[#f96b07]">Browse Genres</Link></li>
              <li><Link href="/locations" className="hover:text-[#f96b07]">Browse Locations</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111315]">
              Broadcasters
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li><Link href="/pricing" className="hover:text-[#f96b07]">Broadcaster Plans</Link></li>
              <li><Link href="/register-station" className="hover:text-[#f96b07]">Register Your Station</Link></li>
              <li><Link href="/about" className="hover:text-[#f96b07]">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-[#f96b07]">Contact Us</Link></li>
              <li><Link href="/login" className="hover:text-[#f96b07]">Station Owner Login</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-zinc-100 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Panorama Group. All rights reserved.</p>
          <p>Live Online Radio Platform · Classic Broadcast, Modern Streaming</p>
        </div>
      </div>
    </footer>
  );
}
