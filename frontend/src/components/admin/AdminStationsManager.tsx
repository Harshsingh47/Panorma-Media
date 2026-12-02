'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ExternalLink, Plus, Radio, Sparkles, AlertCircle } from 'lucide-react';
import { CategoryDTO, LocationTreeDTO, StationCardDTO, StationStatusType } from '@/types/station';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface AdminStationsManagerProps {
  initialStations: StationCardDTO[];
  categories: CategoryDTO[];
  locations: LocationTreeDTO;
}

const statusOptions: StationStatusType[] = [
  'APPROVED',
  'PENDING',
  'DRAFT',
  'UNDER_REVIEW',
  'CHANGES_REQUESTED',
  'REJECTED',
  'SUSPENDED',
  'ARCHIVED',
];

export function AdminStationsManager({
  initialStations,
  categories,
  locations,
}: AdminStationsManagerProps) {
  const [stations, setStations] = useState<StationCardDTO[]>(initialStations);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [countryId, setCountryId] = useState(locations.countries[0]?.id ?? '');
  const [stateId, setStateId] = useState('');
  const [cityId, setCityId] = useState('');
  const [languageId, setLanguageId] = useState(locations.languages[0]?.id ?? '');
  const [categoryIds, setCategoryIds] = useState<string[]>(
    categories[0]?.id ? [categories[0].id] : []
  );
  const [streamUrl, setStreamUrl] = useState('');
  const [fallbackStreamUrl, setFallbackStreamUrl] = useState('');
  const [format, setFormat] = useState<'MP3' | 'AAC' | 'HLS' | 'OGG'>('MP3');
  const [bitrateKbps, setBitrateKbps] = useState('128');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoKey, setLogoKey] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [status, setStatus] = useState<StationStatusType>('APPROVED');
  const [streamStatus, setStreamStatus] = useState<'ONLINE' | 'UNTESTED'>('ONLINE');
  const [isFeatured, setIsFeatured] = useState(false);

  const selectedCountry = locations.countries.find((c) => c.id === countryId);
  const states = selectedCountry?.states ?? [];
  const selectedState = states.find((s) => s.id === stateId);
  const cities = selectedState?.cities ?? [];

  const toggleCategory = (id: string) => {
    setCategoryIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((item) => item !== id) : prev) : [...prev, id]
    );
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'logos');
      const res = await fetch('/api/media/upload', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', message: json.error?.message ?? 'Logo upload failed.' });
        return;
      }
      setLogoUrl(json.data.viewUrl);
      setLogoKey(json.data.key);
      setFeedback({ type: 'success', message: `Uploaded logo to Neon Object Storage (${json.data.key}).` });
    } catch {
      setFeedback({ type: 'error', message: 'Network error uploading logo.' });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/stations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          tagline: tagline || null,
          description,
          countryId,
          stateId: stateId || null,
          cityId: cityId || null,
          languageId,
          categoryIds,
          streamUrl,
          fallbackStreamUrl: fallbackStreamUrl || null,
          format,
          bitrateKbps: bitrateKbps ? Number(bitrateKbps) : null,
          websiteUrl: websiteUrl || null,
          contactEmail: contactEmail || null,
          logoUrl: logoUrl || null,
          logoKey: logoKey || null,
          status,
          streamStatus,
          isFeatured,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: 'error',
          message: json.error?.message ?? 'Validation error while creating station.',
        });
        return;
      }

      setStations((prev) => [json.data, ...prev]);
      setFeedback({ type: 'success', message: `Station "${json.data.name}" saved to PostgreSQL.` });
      setName('');
      setTagline('');
      setDescription('');
      setStreamUrl('');
      setFallbackStreamUrl('');
      setWebsiteUrl('');
      setContactEmail('');
      setLogoUrl('');
      setLogoKey('');
      setShowForm(false);
    } catch {
      setFeedback({ type: 'error', message: 'Network error while saving station.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickPatch = async (
    stationId: string,
    patch: Partial<{ status: StationStatusType; isFeatured: boolean }>
  ) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/stations/${stationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', message: json.error?.message ?? 'Failed to update station.' });
        return;
      }
      setStations((prev) => prev.map((s) => (s.id === stationId ? json.data : s)));
      setFeedback({ type: 'success', message: `Updated "${json.data.name}".` });
    } catch {
      setFeedback({ type: 'error', message: 'Network error updating station.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin — Station Management (Phase 1)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add radio stations directly to PostgreSQL, manage publication statuses, and feature stations on the homepage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View Public Site
          </Link>
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Add Radio Station'}
          </Button>
        </div>
      </div>

      {feedback ? (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      ) : null}

      {showForm ? (
        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-slate-900">Create New Radio Station</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Station Name *
                </label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Radio Horizon 98.3 FM"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Tagline</label>
                <Input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Non-stop hits & local stories"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Description *
                </label>
                <Textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the station format, audience, and programming..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Country *
                </label>
                <Select
                  value={countryId}
                  onChange={(e) => {
                    setCountryId(e.target.value);
                    setStateId('');
                    setCityId('');
                  }}
                >
                  {locations.countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">State</label>
                <Select
                  value={stateId}
                  onChange={(e) => {
                    setStateId(e.target.value);
                    setCityId('');
                  }}
                >
                  <option value="">Optional</option>
                  {states.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">City</label>
                <Select value={cityId} onChange={(e) => setCityId(e.target.value)}>
                  <option value="">Optional</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Language *
                </label>
                <Select value={languageId} onChange={(e) => setLanguageId(e.target.value)}>
                  {locations.languages.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Categories / Genres *
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const selected = categoryIds.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                          selected
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Primary Stream URL *
                </label>
                <Input
                  required
                  type="url"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  placeholder="https://stream.example.com/live.mp3"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Fallback Stream URL
                </label>
                <Input
                  type="url"
                  value={fallbackStreamUrl}
                  onChange={(e) => setFallbackStreamUrl(e.target.value)}
                  placeholder="https://backup.example.com/live.mp3"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Format</label>
                  <Select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as 'MP3' | 'AAC' | 'HLS' | 'OGG')}
                  >
                    <option value="MP3">MP3</option>
                    <option value="AAC">AAC</option>
                    <option value="HLS">HLS (.m3u8)</option>
                    <option value="OGG">OGG</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Bitrate (kbps)
                  </label>
                  <Input
                    type="number"
                    value={bitrateKbps}
                    onChange={(e) => setBitrateKbps(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Publication Status
                  </label>
                  <Select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StationStatusType)}
                  >
                    {statusOptions.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Stream Status
                  </label>
                  <Select
                    value={streamStatus}
                    onChange={(e) => setStreamStatus(e.target.value as 'ONLINE' | 'UNTESTED')}
                  >
                    <option value="ONLINE">ONLINE</option>
                    <option value="UNTESTED">UNTESTED</option>
                  </Select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Website URL
                </label>
                <Input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://station.example.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Contact Email
                </label>
                <Input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="studio@station.example.com"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Station Logo (Neon Object Storage Upload or URL)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                  <Input
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Or paste logo URL / uploaded /api/media/view?key=..."
                    className="flex-1 min-w-60"
                  />
                </div>
                {uploadingLogo ? (
                  <p className="mt-1 text-xs text-indigo-600">Uploading to Neon Object Storage…</p>
                ) : null}
              </div>

              <div className="flex items-center gap-2 sm:col-span-2">
                <input
                  id="isFeatured"
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <label htmlFor="isFeatured" className="text-sm font-medium text-slate-700">
                  Feature on Homepage
                </label>
              </div>

              <div className="flex justify-end gap-3 sm:col-span-2">
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Create Station'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Station Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Station</th>
                <th className="px-5 py-3.5 font-semibold">Location &amp; Language</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Featured</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stations.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Radio className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900">{s.name}</div>
                        <div className="text-xs text-slate-500 font-mono">/{s.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600">
                    <div>
                      {s.city ? `${s.city.name}, ` : ''}
                      {s.country.name}
                    </div>
                    <div className="text-slate-400">{s.language.name}</div>
                  </td>
                  <td className="px-5 py-4">
                    <Select
                      aria-label={`Change status for ${s.name}`}
                      value={s.status}
                      onChange={(e) =>
                        handleQuickPatch(s.id, { status: e.target.value as StationStatusType })
                      }
                      className="h-8 w-40 text-xs"
                    >
                      {statusOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => handleQuickPatch(s.id, { isFeatured: !s.isFeatured })}
                      className="cursor-pointer"
                    >
                      <Badge variant={s.isFeatured ? 'brand' : 'neutral'}>
                        <Sparkles className="h-3 w-3" />
                        {s.isFeatured ? 'Featured' : 'Standard'}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right space-x-3">
                    <Link
                      href={`/station/${s.slug}/ads`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Ads
                    </Link>
                    {s.status === 'APPROVED' ? (
                      <Link
                        href={`/station/${s.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">Hidden publicly</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
