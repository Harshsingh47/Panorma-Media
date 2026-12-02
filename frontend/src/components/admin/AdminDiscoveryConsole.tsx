'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe2,
  Pause,
  Play,
  Radio,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { DiscoveryMode, DiscoveryResultItem } from '@/types/discovery';
import { ImportedReviewStation } from '@/lib/api-client';
import { StationCardDTO } from '@/types/station';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useAudioPreview } from '@/components/player/Phase1PreviewProvider';

interface AdminDiscoveryConsoleProps {
  initialImported: ImportedReviewStation[];
}

export function AdminDiscoveryConsole({ initialImported }: AdminDiscoveryConsoleProps) {
  const { currentStation, playbackState, playStation } = useAudioPreview();

  const [activeTab, setActiveTab] = useState<'search' | 'review'>('search');
  const [mode, setMode] = useState<DiscoveryMode>('search');
  const [q, setQ] = useState('');
  const [countryCode, setCountryCode] = useState('IN');
  const [language, setLanguage] = useState('');
  const [tag, setTag] = useState('');
  const [limit, setLimit] = useState('20');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<DiscoveryResultItem[]>([]);
  const [mirrorUsed, setMirrorUsed] = useState<string | null>(null);
  const [isCached, setIsCached] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [importingUuid, setImportingUuid] = useState<string | null>(null);

  const [importedStations, setImportedStations] =
    useState<ImportedReviewStation[]>(initialImported);
  const [rightsCheckedMap, setRightsCheckedMap] = useState<Record<string, boolean>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});

  const runSearch = async (useFixtures = false) => {
    setLoading(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const params = new URLSearchParams({
        mode,
        limit,
        hideBroken: 'true',
      });
      if (q.trim()) params.set('q', q.trim());
      if (countryCode.trim()) params.set('countryCode', countryCode.trim().toUpperCase());
      if (language.trim()) params.set('language', language.trim());
      if (tag.trim()) params.set('tag', tag.trim());
      if (useFixtures) params.set('useFixtures', 'true');

      const res = await fetch(`/api/radio-discovery/search?${params.toString()}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setErrorMsg(json.error?.message ?? 'Failed to query Radio Browser API');
        setResults([]);
        return;
      }

      setResults(json.data.items ?? []);
      setMirrorUsed(json.data.mirrorUsed ?? null);
      setIsCached(Boolean(json.data.cached));
      if (json.data.dbWarning) {
        setErrorMsg(json.data.dbWarning);
      }
    } catch {
      setErrorMsg('Network error querying discovery API.');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewAudio = (item: DiscoveryResultItem) => {
    const previewDto: StationCardDTO = {
      id: `discovery-${item.externalUuid}`,
      name: item.name,
      slug: item.externalUuid,
      tagline: item.tags.slice(0, 3).join(', ') || null,
      description: 'Discovery preview stream',
      logoUrl: item.logoUrl,
      coverImageUrl: null,
      websiteUrl: item.homepageUrl,
      contactEmail: null,
      contactPhone: null,
      socialLinks: null,
      status: 'PENDING',
      streamStatus: item.lastCheckOk ? 'ONLINE' : 'UNTESTED',
      isDemoFixture: Boolean(item.isDemoFixture),
      isVerified: false,
      isFeatured: false,
      isTrending: false,
      isRecommended: false,
      playCount: item.clickCount,
      favouriteCount: 0,
      country: { id: 'rb', name: item.country, code: item.countryCode, slug: item.countryCode.toLowerCase() },
      state: item.state ? { id: 'rb-state', name: item.state, slug: 'state' } : null,
      city: null,
      language: { id: 'rb-lang', name: item.language, code: item.languageCode, slug: item.languageCode },
      categories: item.tags.slice(0, 2).map((t, i) => ({ id: `${i}`, name: t, slug: t })),
      streams: [
        {
          id: `rb-str-${item.externalUuid}`,
          streamUrl: item.streamUrl,
          resolvedStreamUrl: item.resolvedStreamUrl,
          isPrimary: true,
          priority: 1,
          format: item.format,
          codec: item.codec,
          bitrateKbps: item.bitrateKbps,
          status: item.lastCheckOk ? 'ONLINE' : 'UNTESTED',
        },
      ],
      createdAt: new Date().toISOString(),
    };
    playStation(previewDto);
  };

  const handleImport = async (item: DiscoveryResultItem) => {
    setImportingUuid(item.externalUuid);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const res = await fetch('/api/radio-discovery/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalUuid: item.externalUuid,
          name: item.name,
          country: item.country,
          countryCode: item.countryCode,
          state: item.state,
          language: item.language,
          languageCode: item.languageCode,
          tags: item.tags,
          logoUrl: item.logoUrl,
          homepageUrl: item.homepageUrl,
          streamUrl: item.streamUrl,
          resolvedStreamUrl: item.resolvedStreamUrl,
          codec: item.codec,
          bitrateKbps: item.bitrateKbps,
          format: item.format,
          lastCheckOk: item.lastCheckOk,
          isDemoFixture: Boolean(item.isDemoFixture),
          rawPayload: item.rawPayload,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error?.message ?? 'Import failed');
        return;
      }

      setResults((prev) =>
        prev.map((r) =>
          r.externalUuid === item.externalUuid
            ? {
                ...r,
                duplicate: {
                  isDuplicate: true,
                  reason: 'EXTERNAL_UUID',
                  existingStationId: json.data.id,
                  existingStationName: json.data.name,
                  existingStationStatus: json.data.status,
                },
              }
            : r
        )
      );

      setImportedStations((prev) => [
        {
          ...json.data,
          rightsConfirmed: false,
          verificationNotes: null,
          externalUuid: item.externalUuid,
        },
        ...prev,
      ]);

      setStatusMsg(
        `Imported "${item.name}" as UNVERIFIED / PENDING. Review rights & stream before publishing.`
      );
    } catch {
      setErrorMsg('Network error importing station.');
    } finally {
      setImportingUuid(null);
    }
  };

  const handleReviewDecision = async (
    stationId: string,
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES'
  ) => {
    setErrorMsg(null);
    setStatusMsg(null);

    const rightsConfirmed = Boolean(rightsCheckedMap[stationId]);
    const verificationNotes = notesMap[stationId] ?? '';

    try {
      const res = await fetch('/api/radio-discovery/review', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stationId,
          decision,
          isVerified: decision === 'APPROVE',
          rightsConfirmed,
          verificationNotes: verificationNotes || null,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error?.message ?? 'Review update failed.');
        return;
      }

      setImportedStations((prev) =>
        prev.map((s) =>
          s.id === stationId
            ? {
                ...s,
                ...json.data,
                rightsConfirmed: decision === 'APPROVE',
                verificationNotes: verificationNotes || s.verificationNotes,
              }
            : s
        )
      );
      setStatusMsg(`Updated "${json.data.name}" -> ${json.data.status}`);
    } catch {
      setErrorMsg('Network error updating verification status.');
    }
  };

  const pendingCount = importedStations.filter((s) => s.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin — Radio Station Discovery (Radio Browser)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search external Radio Browser mirrors, inspect codecs &amp; logos, preview streams, and import unverified candidates for review.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'search'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Search &amp; Import
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('review')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'review'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Imported Review Queue ({pendingCount} pending)
          </button>
        </div>
      </div>

      {errorMsg ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          {errorMsg.includes('mirrors') ? (
            <Button size="sm" variant="outline" onClick={() => runSearch(true)}>
              Load Offline Dev Fixtures
            </Button>
          ) : null}
        </div>
      ) : null}

      {statusMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      ) : null}

      {activeTab === 'search' ? (
        <>
          <Card>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runSearch(false);
                }}
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
              >
                <Select
                  value={mode}
                  aria-label="Discovery feed mode"
                  onChange={(e) => setMode(e.target.value as DiscoveryMode)}
                >
                  <option value="search">Custom Search</option>
                  <option value="topclick">Popular (Top Clicks)</option>
                  <option value="topvote">Top Voted</option>
                  <option value="lastchange">Recently Changed</option>
                  <option value="bycountrycode">By Country Code</option>
                  <option value="bylanguage">By Language</option>
                  <option value="bytag">By Genre / Tag</option>
                </Select>

                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Station name..."
                />

                <Input
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  placeholder="Country code (IN, US, GB)"
                  maxLength={2}
                />

                <Input
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  placeholder="Language (hindi, english)"
                />

                <Input
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="Genre/tag (bollywood, news)"
                />

                <div className="flex gap-2">
                  <Select value={limit} onChange={(e) => setLimit(e.target.value)} className="w-20">
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="35">35</option>
                    <option value="50">50</option>
                  </Select>
                  <Button type="submit" disabled={loading} className="flex-1">
                    <Search className="h-4 w-4" />
                    {loading ? 'Searching…' : 'Search'}
                  </Button>
                </div>
              </form>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div>
                  {mirrorUsed ? (
                    <span>
                      Source: <code className="font-mono text-slate-700">{mirrorUsed}</code>{' '}
                      {isCached ? '(cached)' : '(live)'}
                    </span>
                  ) : (
                    <span>Queries configurable Radio Browser mirrors with automatic fallback &amp; caching.</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => runSearch(true)}
                  className="font-medium text-indigo-600 hover:underline cursor-pointer"
                >
                  Load Offline Dev Fixtures
                </button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {results.map((item) => {
              const isPlaying =
                currentStation?.id === `discovery-${item.externalUuid}` &&
                playbackState === 'playing';
              return (
                <Card key={item.externalUuid}>
                  <CardContent className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {item.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.logoUrl}
                            alt={item.name}
                            className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                            <Radio className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-bold text-slate-900">{item.name}</h3>
                          <p className="truncate text-xs text-slate-500">
                            {item.state ? `${item.state}, ` : ''}
                            {item.country} ({item.countryCode}) · {item.language}
                          </p>
                        </div>
                      </div>

                      <Badge variant={item.lastCheckOk ? 'live' : 'warn'}>
                        {item.lastCheckOk ? 'Check OK' : 'Unchecked'}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="brand">
                        {item.format}
                        {item.bitrateKbps ? ` · ${item.bitrateKbps} kbps` : ''}
                      </Badge>
                      {item.codec ? <Badge variant="neutral">{item.codec}</Badge> : null}
                      {item.isDemoFixture ? <Badge variant="warn">Demo Fixture</Badge> : null}
                      {item.tags.slice(0, 4).map((t) => (
                        <Badge key={t} variant="neutral">
                          #{t}
                        </Badge>
                      ))}
                    </div>

                    <div className="rounded-xl bg-slate-50 p-2.5 text-[11px] font-mono text-slate-600 break-all">
                      <div>Stream: {item.streamUrl}</div>
                      {item.resolvedStreamUrl && item.resolvedStreamUrl !== item.streamUrl ? (
                        <div className="mt-1 text-slate-500">Resolved: {item.resolvedStreamUrl}</div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant={isPlaying ? 'dark' : 'outline'}
                          onClick={() => handlePreviewAudio(item)}
                        >
                          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          {isPlaying ? 'Pause' : 'Test Play'}
                        </Button>
                        {item.homepageUrl ? (
                          <a
                            href={item.homepageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                          >
                            Site <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>

                      {item.duplicate.isDuplicate ? (
                        <Badge variant="warn">
                          Duplicate ({item.duplicate.reason}) · {item.duplicate.existingStationStatus}
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          disabled={importingUuid === item.externalUuid}
                          onClick={() => handleImport(item)}
                        >
                          <Download className="h-3.5 w-3.5" />
                          {importingUuid === item.externalUuid ? 'Importing…' : 'Import as Pending'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {importedStations.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-slate-500">
                No Radio Browser stations imported yet. Use Search &amp; Import to queue candidates.
              </CardContent>
            </Card>
          ) : (
            importedStations.map((st) => (
              <Card key={st.id}>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900">{st.name}</h3>
                        <Badge
                          variant={
                            st.status === 'APPROVED'
                              ? 'live'
                              : st.status === 'REJECTED'
                                ? 'error'
                                : 'warn'
                          }
                        >
                          {st.status}
                        </Badge>
                        {st.isVerified ? (
                          <Badge variant="brand">
                            <ShieldCheck className="h-3 w-3" /> Verified
                          </Badge>
                        ) : (
                          <Badge variant="neutral">Unverified Candidate</Badge>
                        )}
                        {st.isDemoFixture ? <Badge variant="warn">Demo Fixture</Badge> : null}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        <Globe2 className="mr-1 inline h-3.5 w-3.5" />
                        {st.country.name} · {st.language.name} · UUID:{' '}
                        <code className="font-mono">{st.externalUuid}</code>
                      </p>
                    </div>

                    {st.status === 'APPROVED' ? (
                      <Link
                        href={`/station/${st.slug}`}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        View Public Page →
                      </Link>
                    ) : null}
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <Input
                      value={notesMap[st.id] ?? st.verificationNotes ?? ''}
                      onChange={(e) =>
                        setNotesMap((prev) => ({ ...prev, [st.id]: e.target.value }))
                      }
                      placeholder="Verification notes (stream check, broadcaster permission email, etc.)"
                    />
                    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={rightsCheckedMap[st.id] ?? st.rightsConfirmed}
                        onChange={(e) =>
                          setRightsCheckedMap((prev) => ({ ...prev, [st.id]: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                      Confirm stream playability, station identity &amp; listing/branding authorization
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleReviewDecision(st.id, 'APPROVE')}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Approve &amp; Publish
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReviewDecision(st.id, 'REQUEST_CHANGES')}
                    >
                      Request Changes
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleReviewDecision(st.id, 'REJECT')}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
