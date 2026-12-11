'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
  Globe2,
  Headphones,
  Megaphone,
  MessageCircle,
  Phone,
  Radio,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlanTier {
  name: string;
  badge: string;
  price: string;
  cadence: string;
  description: string;
  highlighted?: boolean;
  ctaLabel: string;
  ctaHref: string;
  external?: boolean;
  features: string[];
}

const PLAN_TIERS: PlanTier[] = [
  {
    name: 'Basic Directory',
    badge: 'Always Free',
    price: '₹0',
    cadence: 'forever',
    description:
      'For independent online stations and CRS broadcasters who already have an active stream URL.',
    ctaLabel: 'Register Station Free',
    ctaHref: '/register-station',
    features: [
      'Dedicated public station profile page',
      'Live browser + mobile audio playback',
      'Embeddable HTML player widget for your website',
      'Genre, language & location directory listing',
      'Self-serve station owner login & profile',
    ],
  },
  {
    name: 'CRS Go-Live',
    badge: 'Most Popular',
    price: '₹999',
    cadence: '/ month',
    highlighted: true,
    description:
      'Complete internet radio launch kit for Community Radio Stations (CRS) and regional broadcasters.',
    ctaLabel: 'Start on WhatsApp',
    ctaHref:
      'https://wa.me/917018227148?text=Hi%20Panorama%20Group%2C%20I%20want%20to%20launch%20with%20the%20CRS%20Go-Live%20plan.',
    external: true,
    features: [
      'Everything in Basic Directory',
      '24×7 internet radio stream & Auto DJ onboarding',
      'Featured homepage & regional dial consideration',
      'Station-owned banner & promo ad slots',
      'Direct phone & WhatsApp technical support',
    ],
  },
  {
    name: 'Growth + Ads',
    badge: 'Monetize',
    price: '₹2,499',
    cadence: '/ month',
    description:
      'Built for active stations growing audiences across India and monetizing local sponsorships.',
    ctaLabel: 'Talk to Sales',
    ctaHref:
      'https://wa.me/917018263118?text=Hi%20Panorama%20Group%2C%20I%20am%20interested%20in%20the%20Growth%20%2B%20Ads%20broadcaster%20plan.',
    external: true,
    features: [
      'Everything in CRS Go-Live',
      'Priority directory & campaign visibility',
      'Audio commercial & jingle production advisory',
      'Multi-format stream optimization (MP3 / AAC / HLS)',
      'Dedicated campaign & sponsorship consultation',
    ],
  },
  {
    name: 'Network & App',
    badge: 'Custom',
    price: 'Custom',
    cadence: 'quote',
    description:
      'End-to-end broadcast production, branded mobile apps, and multi-station CRS network solutions.',
    ctaLabel: 'Request Quote',
    ctaHref: '/contact',
    features: [
      'Custom Android Play Store radio app in your branding',
      'Multi-station dashboard for media networks',
      'End-to-end CRS show & awareness campaign production',
      'Dedicated technical lead & SLA monitoring',
    ],
  },
];

const ONBOARDING_STEPS = [
  {
    step: '01',
    icon: Radio,
    title: 'Register or Pick a Plan',
    summary:
      'Submit your station details in 2 minutes for a free Basic listing, or choose a CRS Go-Live package with guided streaming setup.',
  },
  {
    step: '02',
    icon: Headphones,
    title: 'Connect Stream or Auto DJ',
    summary:
      'Link your existing MP3, AAC, or HLS broadcast URL—or let our technical team configure 24×7 cloud streaming for your station.',
  },
  {
    step: '03',
    icon: Megaphone,
    title: 'Go Live & Monetize Ads',
    summary:
      'Reach listeners worldwide, embed your live player on any website, and publish station sponsor banners from your owner dashboard.',
  },
];

const BROADCASTER_FAQS = [
  {
    question: 'Can Community Radio Stations (CRS) join without existing streaming servers?',
    answer:
      'Yes. If you already have an Icecast, Shoutcast, or HLS stream URL, you can list for free immediately. If you need 24×7 cloud streaming, Auto DJ setup, or studio integration, our CRS Go-Live plan handles the full setup at a fraction of traditional server maintenance costs.',
  },
  {
    question: 'Which audio stream formats work on Panorama Group?',
    answer:
      'Panorama Group supports HTTPS MP3, AAC/AAC+, OGG, and HLS (.m3u8) live streams across desktop and mobile browsers, with optional primary + fallback stream URLs.',
  },
  {
    question: 'Can we embed the Panorama Group radio player on our own website?',
    answer:
      'Yes—every station profile includes an "Embed Player" button that generates a ready-to-paste HTML iframe snippet (dark or light theme) with play/pause controls and live frequency waves.',
  },
  {
    question: 'How do station owners earn from advertisements on their page?',
    answer:
      'Verified station owners get access to Manage Station Ads (/station/[slug]/ads) to publish sponsor banners, images, and destination links directly on their station page while tracking impressions and clicks.',
  },
  {
    question: 'How fast can a new station go live?',
    answer:
      'Self-registered stations with a verified stream URL are typically reviewed and published within 24 hours. Managed CRS Go-Live setups with full technical onboarding are coordinated directly via phone or WhatsApp.',
  },
];

export function PricingAndFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-16">
      {/* Pricing Tiers */}
      <section aria-labelledby="plans-heading">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {PLAN_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={cn(
                'flex flex-col justify-between rounded-2xl border p-6 transition',
                tier.highlighted
                  ? 'border-[#f96b07] bg-[#111315] text-white shadow-[0_18px_40px_rgba(17,19,21,0.16)]'
                  : 'border-zinc-200 bg-white text-[#111315] shadow-[0_2px_12px_rgba(17,19,21,0.04)]'
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-extrabold">{tier.name}</h2>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                      tier.highlighted
                        ? 'bg-[#f96b07] text-white'
                        : 'bg-zinc-100 text-zinc-700'
                    )}
                  >
                    {tier.highlighted ? <Sparkles className="h-3 w-3" /> : null}
                    {tier.badge}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-3xl font-black tracking-tight">
                    {tier.price}
                  </span>
                  <span
                    className={cn(
                      'text-xs font-medium',
                      tier.highlighted ? 'text-zinc-400' : 'text-zinc-500'
                    )}
                  >
                    {tier.cadence}
                  </span>
                </div>

                <p
                  className={cn(
                    'mt-3 text-xs leading-relaxed',
                    tier.highlighted ? 'text-zinc-300' : 'text-zinc-600'
                  )}
                >
                  {tier.description}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-current/10 pt-5">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs leading-relaxed">
                      <Check
                        className={cn(
                          'mt-0.5 h-3.5 w-3.5 shrink-0',
                          tier.highlighted ? 'text-[#f96b07]' : 'text-[#f96b07]'
                        )}
                      />
                      <span className={tier.highlighted ? 'text-zinc-200' : 'text-zinc-700'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-2">
                {tier.external ? (
                  <a
                    href={tier.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'flex h-10 w-full items-center justify-center gap-2 rounded-full font-display text-xs font-bold uppercase tracking-wider transition',
                      tier.highlighted
                        ? 'bg-[#f96b07] text-white hover:bg-[#e05b00]'
                        : 'bg-[#111315] text-white hover:bg-[#f96b07]'
                    )}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {tier.ctaLabel}
                  </a>
                ) : (
                  <Link
                    href={tier.ctaHref}
                    className={cn(
                      'flex h-10 w-full items-center justify-center rounded-full font-display text-xs font-bold uppercase tracking-wider transition',
                      tier.highlighted
                        ? 'bg-[#f96b07] text-white hover:bg-[#e05b00]'
                        : 'border border-zinc-300 bg-zinc-50 text-[#111315] hover:border-[#111315] hover:bg-white'
                    )}
                  >
                    {tier.ctaLabel}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3-Step Go Live Flow */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-[0_2px_16px_rgba(17,19,21,0.04)] sm:p-10">
        <div className="max-w-2xl">
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#f96b07]">
            Simple 3-Step Onboarding
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#111315] sm:text-3xl">
            How to Launch Your Online Radio Station
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Designed for community radio stations, regional FM/AM outlets, and independent voices across India.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {ONBOARDING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-zinc-100 bg-zinc-50/70 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#f96b07]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-2xl font-black text-zinc-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#111315]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{item.summary}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ + Direct Team CTA */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#f96b07]">
            Broadcaster FAQ
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#111315]">
            Frequently Asked Questions
          </h2>

          <div className="mt-6 space-y-3">
            {BROADCASTER_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-zinc-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-bold text-[#111315] hover:bg-zinc-50 cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-zinc-500 transition-transform',
                        isOpen && 'rotate-180 text-[#f96b07]'
                      )}
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-zinc-100 px-5 py-4 text-xs leading-relaxed text-zinc-600">
                      {faq.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-zinc-800 bg-[#111315] p-6 text-white sm:p-7">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f96b07]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#f96b07]">
              <Globe2 className="h-3.5 w-3.5" />
              30+ CRS Partners Pan-India
            </div>
            <h3 className="mt-4 font-display text-xl font-extrabold">
              Need Help Setting Up Your Stream?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300">
              Speak directly with Panorama Media&apos;s leadership or digital streaming desk for CRS onboarding, audio production, or custom apps.
            </p>

            <div className="mt-5 space-y-3 border-t border-zinc-800 pt-5 text-xs">
              <div>
                <div className="font-bold text-white">Avdhesh Negi</div>
                <div className="text-zinc-400">Founder &amp; Managing Director</div>
                <a
                  href="tel:+917018263118"
                  className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#f96b07] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  +91 70182 63118
                </a>
              </div>

              <div>
                <div className="font-bold text-white">Harshpreet Singh</div>
                <div className="text-zinc-400">
                  Digital &amp; Technical Operations Lead (Web, Live Radio Streaming)
                </div>
                <a
                  href="tel:+917018227148"
                  className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#f96b07] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  +9170182 27148
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/register-station"
                className="inline-flex h-10 items-center rounded-full bg-[#f96b07] px-5 font-display text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#e05b00]"
              >
                Register Free Now
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center rounded-full border border-zinc-700 px-5 font-display text-xs font-bold uppercase tracking-wider text-zinc-200 transition hover:border-white"
              >
                Contact Page
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
