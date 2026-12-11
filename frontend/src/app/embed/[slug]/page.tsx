import { notFound } from 'next/navigation';
import { fetchStationBySlug } from '@/lib/api-client';
import { EmbedPlayerWidget } from '@/components/player/EmbedPlayerWidget';

export const dynamic = 'force-dynamic';

export default async function EmbedStationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ theme?: string }>;
}) {
  const { slug } = await params;
  const { theme } = await searchParams;
  const result = await fetchStationBySlug(slug).catch(() => null);

  if (!result) {
    notFound();
  }

  const resolvedTheme = theme === 'light' ? 'light' : 'dark';

  return (
    <div className="flex min-h-screen items-center justify-center bg-transparent p-2">
      <EmbedPlayerWidget station={result.station} theme={resolvedTheme} />
    </div>
  );
}
