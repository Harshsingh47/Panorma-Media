import Link from 'next/link';
import { Radio } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Radio className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold text-slate-900">Panorma Media</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              Centralized multi-station online radio directory and streaming marketplace connecting global listeners, broadcasters, and advertisers.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Discover
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/explore" className="hover:text-indigo-600">Explore Stations</Link></li>
              <li><Link href="/categories" className="hover:text-indigo-600">Browse Categories</Link></li>
              <li><Link href="/locations" className="hover:text-indigo-600">Browse Locations</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/about" className="hover:text-indigo-600">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600">Contact Us</Link></li>
              <li><Link href="/admin/stations" className="hover:text-indigo-600">Admin Station Manager</Link></li>
              <li><Link href="/login" className="hover:text-indigo-600">Account Access</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Panorma Media. All rights reserved.</p>
          <p>Phase 1 Foundation — PostgreSQL-backed directory &amp; preview player.</p>
        </div>
      </div>
    </footer>
  );
}
