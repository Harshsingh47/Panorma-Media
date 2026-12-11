import { PricingAndFaq } from '@/components/marketing/PricingAndFaq';

export const metadata = {
  title: 'Broadcaster Plans & Pricing',
  description:
    'Affordable 24×7 internet radio packages, free basic directory listings, embeddable players, and CRS broadcast solutions by Panorama Group.',
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-[#f96b07]">
          Internet Radio &amp; Digital Broadcast Initiative
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#111315] sm:text-4xl">
          Broadcaster Plans &amp; Packages
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-600">
          Take your community or regional station live 24×7 worldwide—start free with an existing stream URL, or launch a managed CRS digital broadcast package at the cost of a single month&apos;s basic expense.
        </p>
      </div>

      <div className="mt-10">
        <PricingAndFaq />
      </div>
    </div>
  );
}
