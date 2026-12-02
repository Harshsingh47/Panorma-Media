'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Megaphone, Plus, AlertCircle } from 'lucide-react';
import { AdMediaType, AdPlacementCode, AdvertisementDTO } from '@/types/ad';
import { StationCardDTO } from '@/types/station';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface AdminAdsManagerProps {
  initialAds: AdvertisementDTO[];
  stations: StationCardDTO[];
}

export function AdminAdsManager({ initialAds, stations }: AdminAdsManagerProps) {
  const [ads, setAds] = useState<AdvertisementDTO[]>(initialAds);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ownershipScope, setOwnershipScope] = useState<'PLATFORM_CAMPAIGN' | 'STATION_OWNED'>(
    'PLATFORM_CAMPAIGN'
  );
  const [stationId, setStationId] = useState(stations[0]?.id ?? '');
  const [placementCode, setPlacementCode] = useState<AdPlacementCode>('TOP_BANNER');
  const [mediaType, setMediaType] = useState<AdMediaType>('BANNER');
  const [destinationUrl, setDestinationUrl] = useState('https://example.org/offer');
  const [ctaLabel, setCtaLabel] = useState('Learn More');
  const [accentColor, setAccentColor] = useState<'indigo' | 'emerald' | 'amber' | 'slate'>('indigo');
  const [imageUrl, setImageUrl] = useState('');
  const [imageKey, setImageKey] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', file.type.startsWith('video/') ? 'videos' : 'banners');
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', message: json.error?.message ?? 'Media upload failed.' });
        return;
      }
      setImageUrl(json.data.viewUrl);
      setImageKey(json.data.key);
      if (json.data.kind === 'video') setMediaType('VIDEO');
      setFeedback({ type: 'success', message: `Uploaded ${json.data.kind} to Neon Object Storage (${json.data.key}).` });
    } catch {
      setFeedback({ type: 'error', message: 'Network error uploading banner.' });
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/advertisements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title,
          description: description || null,
          ownershipScope,
          mediaType,
          stationId: ownershipScope === 'STATION_OWNED' ? stationId : null,
          placementCode,
          destinationUrl,
          ctaLabel,
          accentColor,
          imageUrl: imageUrl || null,
          imageKey: imageKey || null,
          status: 'ACTIVE',
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', message: json.error?.message ?? 'Failed to create ad.' });
        return;
      }
      setAds((prev) => [json.data, ...prev]);
      setFeedback({ type: 'success', message: `Created advertisement "${json.data.title}".` });
      setTitle('');
      setDescription('');
      setImageUrl('');
      setImageKey('');
      setShowForm(false);
    } catch {
      setFeedback({ type: 'error', message: 'Network error creating advertisement.' });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (ad: AdvertisementDTO) => {
    const nextStatus = ad.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      const res = await fetch(`/api/advertisements/${ad.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setAds((prev) => prev.map((item) => (item.id === ad.id ? json.data : item)));
      }
    } catch {
      setFeedback({ type: 'error', message: 'Failed to toggle ad status.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin — Advertisements &amp; Campaigns
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage platform-wide and station-specific advertisements with live impression, click, and CTR tracking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Preview on Homepage
          </Link>
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'New Advertisement'}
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
            <h2 className="text-base font-bold text-slate-900">Create Advertisement</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Headline / Title *
                </label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Festive Audio Sale — Up to 30% Off"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <Textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short supporting copy..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ownership Scope
                </label>
                <Select
                  value={ownershipScope}
                  onChange={(e) =>
                    setOwnershipScope(e.target.value as 'PLATFORM_CAMPAIGN' | 'STATION_OWNED')
                  }
                >
                  <option value="PLATFORM_CAMPAIGN">Platform Campaign (All Stations)</option>
                  <option value="STATION_OWNED">Station-Owned Sponsor</option>
                </Select>
              </div>

              {ownershipScope === 'STATION_OWNED' ? (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Target Station
                  </label>
                  <Select value={stationId} onChange={(e) => setStationId(e.target.value)}>
                    {stations.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Placement Slot
                  </label>
                  <Select
                    value={placementCode}
                    onChange={(e) => setPlacementCode(e.target.value as AdPlacementCode)}
                  >
                    <option value="TOP_BANNER">TOP_BANNER (1200×300)</option>
                    <option value="BELOW_PLAYER">BELOW_PLAYER (970×250)</option>
                    <option value="SIDEBAR">SIDEBAR (300×600)</option>
                    <option value="BOTTOM_BANNER">BOTTOM_BANNER (728×90)</option>
                  </Select>
                </div>
              )}

              {ownershipScope === 'STATION_OWNED' ? (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Placement Slot
                  </label>
                  <Select
                    value={placementCode}
                    onChange={(e) => setPlacementCode(e.target.value as AdPlacementCode)}
                  >
                    <option value="SIDEBAR">SIDEBAR (300×600)</option>
                    <option value="BELOW_PLAYER">BELOW_PLAYER (970×250)</option>
                    <option value="TOP_BANNER">TOP_BANNER (1200×300)</option>
                    <option value="BOTTOM_BANNER">BOTTOM_BANNER (728×90)</option>
                  </Select>
                </div>
              ) : null}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Destination URL *
                </label>
                <Input
                  required
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  CTA Button Label
                </label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Card Theme
                </label>
                <Select
                  value={accentColor}
                  onChange={(e) =>
                    setAccentColor(e.target.value as 'indigo' | 'emerald' | 'amber' | 'slate')
                  }
                >
                  <option value="indigo">Indigo Dark</option>
                  <option value="emerald">Emerald Dark</option>
                  <option value="amber">Amber Dark</option>
                  <option value="slate">Clean Light</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ad Format (Banner / Image / Video)
                </label>
                <Select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as AdMediaType)}
                >
                  <option value="BANNER">Banner</option>
                  <option value="IMAGE">Image Poster</option>
                  <option value="VIDEO">Video Spot (MP4/WebM)</option>
                </Select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Media File (Image or MP4/WebM Video — Neon Object Storage)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
                    onChange={handleBannerUpload}
                    disabled={uploading}
                    className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700"
                  />
                  <Input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or image / video URL"
                    className="flex-1 min-w-56"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Publishing...' : 'Publish Advertisement'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Advertisement</th>
                <th className="px-5 py-3.5 font-semibold">Placement &amp; Scope</th>
                <th className="px-5 py-3.5 font-semibold">Impressions</th>
                <th className="px-5 py-3.5 font-semibold">Clicks</th>
                <th className="px-5 py-3.5 font-semibold">CTR</th>
                <th className="px-5 py-3.5 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ads.map((ad) => (
                <tr key={ad.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Megaphone className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900">{ad.title}</div>
                        <div className="text-xs text-slate-500">
                          {ad.stationName ? `Station: ${ad.stationName}` : ad.campaignName || 'Platform Ad'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <Badge variant="brand">{ad.placementCode}</Badge>
                    <div className="mt-1 text-slate-500">{ad.ownershipScope}</div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-700">
                    {ad.impressionsCount.toLocaleString()}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-700">
                    {ad.clicksCount.toLocaleString()}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-indigo-600">
                    {ad.ctrPct}%
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button type="button" onClick={() => toggleStatus(ad)} className="cursor-pointer">
                      <Badge variant={ad.status === 'ACTIVE' ? 'live' : 'warn'}>{ad.status}</Badge>
                    </button>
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
