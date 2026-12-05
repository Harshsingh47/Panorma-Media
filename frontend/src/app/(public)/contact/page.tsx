import Link from 'next/link';
import { Mail, ShieldAlert, Radio, Phone, MessageCircle, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'Contact Us',
  description: 'Contact Panorama Group for station partnerships, advertising inquiries, or copyright reports.',
};

const DIRECT_CONTACTS = [
  {
    name: 'Avdhesh Negi',
    role: 'Founder & Managing Director | Panorama Media',
    specialization: null,
    phoneDisplay: '+91 70182 63118',
    telHref: 'tel:+917018263118',
    whatsappHref: 'https://wa.me/917018263118',
  },
  {
    name: 'Harshpreet Singh',
    role: 'Digital & Technical Operations Lead | Panorama Media',
    specialization: '(Web, Live Radio Streaming & Social Media)',
    phoneDisplay: '+9170182 27148',
    telHref: 'tel:+9170182 27148',
    whatsappHref: 'https://wa.me/917018227148',
  },
] as const;

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f96b07]">
        Panorama Group · Get In Touch
      </p>
      <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#111315]">
        Contact Us
      </h1>
      <p className="mt-2 text-sm text-zinc-600">
        Reach our leadership and operations team directly for station onboarding, live streaming setup, sponsorship inquiries, or licensing &amp; compliance notices.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {DIRECT_CONTACTS.map((person) => (
          <Card key={person.name} className="border-zinc-200 transition hover:border-[#f96b07]/40">
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#f96b07]">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#111315]">{person.name}</h2>
                  <p className="mt-0.5 text-xs font-medium text-zinc-700">{person.role}</p>
                  {person.specialization && (
                    <p className="mt-0.5 text-xs text-zinc-500">{person.specialization}</p>
                  )}
                </div>
              </div>

              <div className="border-t border-zinc-100 pt-3">
                <p className="text-xs font-semibold text-zinc-700">
                  Phone / WhatsApp:{' '}
                  <a
                    href={person.telHref}
                    className="font-bold text-[#111315] underline decoration-zinc-300 underline-offset-2 hover:text-[#f96b07]"
                  >
                    {person.phoneDisplay}
                  </a>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <a
                    href={person.telHref}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-[#111315] transition hover:border-[#111315] hover:bg-white"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#f96b07]" />
                    Call
                  </a>
                  <a
                    href={person.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#f96b07]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <Card>
          <CardContent className="space-y-2">
            <Radio className="h-5 w-5 text-[#f96b07]" />
            <h2 className="text-sm font-bold text-[#111315]">Station Partnerships</h2>
            <p className="text-xs text-zinc-600">stations@panoramagroup.example.org</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2">
            <Mail className="h-5 w-5 text-[#f96b07]" />
            <h2 className="text-sm font-bold text-[#111315]">Advertising Desk</h2>
            <p className="text-xs text-zinc-600">ads@panoramagroup.example.org</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2">
            <ShieldAlert className="h-5 w-5 text-[#f96b07]" />
            <h2 className="text-sm font-bold text-[#111315]">Copyright &amp; Takedowns</h2>
            <p className="text-xs text-zinc-600">compliance@panoramagroup.example.org</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6">
        <p className="text-sm text-zinc-600">
          Are you an administrator adding stations during Phase 1?{' '}
          <Link href="/admin/stations" className="font-semibold text-[#f96b07] hover:underline">
            Open the Admin Station Manager →
          </Link>
        </p>
      </div>
    </div>
  );
}
