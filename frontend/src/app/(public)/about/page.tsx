import Link from 'next/link';
import { Radio, ShieldCheck, Globe2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'About Us',
  description: 'Learn about Panorama Group, our global online radio directory, and broadcaster partnerships.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        About Panorama Group
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600">
        Panorama Group is a centralized multi-station online radio directory, streaming gateway, and advertising marketplace built to connect global listeners with verified local, regional, and international broadcasters.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="space-y-2.5">
            <Radio className="h-6 w-6 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Free Guest Listening</h2>
            <p className="text-sm text-slate-600">
              Listeners can explore and tune in immediately without forced account registration.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2.5">
            <Globe2 className="h-6 w-6 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Free Basic Listing</h2>
            <p className="text-sm text-slate-600">
              Radio station owners always receive a permanently free Basic station profile and directory listing.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2.5">
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Rights-First Curation</h2>
            <p className="text-sm text-slate-600">
              Every listed station undergoes stream verification and broadcasting rights confirmation before public approval.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10">
        <Link
          href="/explore"
          className="inline-flex h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Explore Live Radio Stations
        </Link>
      </div>
    </div>
  );
}
