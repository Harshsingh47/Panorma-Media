import Link from 'next/link';
import { Radio, Globe2, Award } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'About Panorama Media',
  description:
    'Founded in 2014, Panorama Media partners with 30+ Community Radio Stations across India and takes local voices global with 24×7 internet radio.',
};

const HIGHLIGHTS = [
  {
    icon: Award,
    eyebrow: 'Since 2014',
    title: '10+ Years of Media Expertise',
    summary:
      'Short films, commercial advertising, digital marketing, and broadcast production for brands, institutions, and broadcasters across India.',
  },
  {
    icon: Radio,
    eyebrow: 'Since 2018',
    title: '30+ Community Radio Stations',
    summary:
      'Eight years partnering pan-India on thematic radio shows, high-impact audio commercials, public awareness campaigns, and special broadcast projects.',
  },
  {
    icon: Globe2,
    eyebrow: '24×7 Worldwide',
    title: 'Taking Local Voices Global',
    summary:
      'Budget-friendly, all-in-one internet radio platform eliminating high server costs and complex infrastructure for community and regional stations.',
  },
] as const;

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f96b07]">
        Panorama Group · Est. 2014
      </p>
      <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#111315] sm:text-4xl">
        About Panorama Media
      </h1>

      <div className="mt-6 space-y-4 text-base leading-relaxed text-zinc-700">
        <p>
          Founded in 2014, Panorama Media is a full-service media production, advertising, and digital solutions agency with over a decade of creative and technical expertise. What began as a passion for storytelling through short films, commercial advertising, and digital marketing has evolved into a trusted creative powerhouse for brands, institutions, and broadcasters across India.
        </p>
        <p>
          Since 2018, we have been deeply dedicated to Radio Production. Over the last eight years, Panorama Media has proudly partnered with 30+ Community Radio Stations (CRS) pan-India, producing engaging thematic radio shows, high-impact audio commercials, public awareness campaigns, and end-to-end special broadcast projects.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="border-zinc-200">
              <CardContent className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#f96b07]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    {item.eyebrow}
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-[#111315]">{item.title}</h2>
                <p className="text-sm leading-relaxed text-zinc-600">{item.summary}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <section className="mt-10 rounded-2xl border border-zinc-200 bg-white p-7 shadow-[0_2px_12px_rgba(17,19,21,0.04)] sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f96b07]">
          Internet Radio &amp; Digital Broadcast Initiative
        </p>
        <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#111315]">
          Our Vision: Taking Local Voices Global
        </h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-zinc-700">
          <p>
            Today, every local and community radio station aspires to reach listeners beyond geographical boundaries. However, high server costs, technical maintenance, and complex digital infrastructure often hold them back.
          </p>
          <p>
            To bridge this gap, we launched our dedicated Internet Radio &amp; Digital Broadcast Initiative—a budget-friendly, all-in-one platform built specifically for community and regional stations. Now, at the cost of just a single month&apos;s basic expense, any radio station can go live 24×7 worldwide, expand its digital footprint, and unlock year-round listener engagement and revenue opportunities.
          </p>
          <p className="font-medium text-[#111315]">
            At Panorama Media, we combine creative excellence with affordable technology—empowering local voices to be heard around the world.
          </p>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/explore"
          className="inline-flex h-11 items-center rounded-full bg-[#f96b07] px-6 text-sm font-semibold text-white transition hover:bg-[#e05b00]"
        >
          Explore Live Radio Stations
        </Link>
        <Link
          href="/pricing"
          className="inline-flex h-11 items-center rounded-full border border-zinc-200 bg-white px-6 text-sm font-semibold text-[#111315] transition hover:border-[#111315]"
        >
          View Broadcaster Plans
        </Link>
        <Link
          href="/register-station"
          className="inline-flex h-11 items-center rounded-full border border-zinc-200 bg-white px-6 text-sm font-semibold text-[#111315] transition hover:border-[#111315]"
        >
          Register Your Station
        </Link>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center rounded-full border border-zinc-200 bg-zinc-50 px-6 text-sm font-semibold text-zinc-700 transition hover:bg-white hover:text-[#111315]"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
