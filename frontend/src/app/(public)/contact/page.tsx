import Link from 'next/link';
import { Mail, ShieldAlert, Radio } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'Contact Us',
  description: 'Contact Panorama Group for station partnerships, advertising inquiries, or copyright reports.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Contact Us</h1>
      <p className="mt-2 text-sm text-slate-600">
        Reach our team for station onboarding, sponsorship inquiries, or licensing &amp; copyright compliance notices.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        <Card>
          <CardContent className="space-y-2">
            <Radio className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Station Partnerships</h2>
            <p className="text-xs text-slate-600">stations@panoramagroup.example.org</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2">
            <Mail className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Advertising Desk</h2>
            <p className="text-xs text-slate-600">ads@panoramagroup.example.org</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2">
            <ShieldAlert className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Copyright &amp; Takedowns</h2>
            <p className="text-xs text-slate-600">compliance@panoramagroup.example.org</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-600">
          Are you an administrator adding stations during Phase 1?{' '}
          <Link href="/admin/stations" className="font-semibold text-indigo-600 hover:underline">
            Open the Admin Station Manager →
          </Link>
        </p>
      </div>
    </div>
  );
}
