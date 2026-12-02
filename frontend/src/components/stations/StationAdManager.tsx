'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  LayoutTemplate,
  Megaphone,
  Plus,
  Trash2,
} from 'lucide-react';
import { AdMediaType, AdPlacementCode, AdvertisementDTO } from '@/types/ad';
import { StationCardDTO } from '@/types/station';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { AdBanner } from '@/components/ads/AdBanner';

interface StationAdManagerProps {
  station: StationCardDTO;
  initialAds: AdvertisementDTO[];
}

export function StationAdManager({ station, initialAds }: StationAdManagerProps) {
  const [ads, setAds] = useState<AdvertisementDTO[]>(initialAds);
  const [showForm, setShowForm] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const [mediaType, setMediaType] = useState<AdMediaType>('BANNER');
  const [placementCode, setPlacementCode] = useState<AdPlacementCode>('BELOW_PLAYER');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [destinationUrl, setDestinationUrl] = useState('https://example.org/sponsor');
  const [ctaLabel, setCtaLabel] = useState('Visit Sponsor');
  const [accentColor, setAccentColor] = useState<'indigo' | 'emerald' | 'amber' | 'slate'>('indigo');
  const [imageUrl, setImageUrl] = useState('');
  const [imageKey, setImageKey] = useState('');

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (json.data.kind === 'video') {
        setMediaType('VIDEO');
      } else if (mediaType === 'VIDEO') {
        setMediaType('IMAGE');
      }
      setFeedback({
        type: 'success',
        message: `Uploaded ${json.data.kind} to Neon Object Storage (${json.data.key}).`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Network error uploading advertisement media.' });
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/stations/${station.id}/ads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title,
          description: description || null,
          mediaType,
          placementCode,
          destinationUrl,
          ctaLabel,
          accentColor,
          imageUrl: imageUrl || null,
          imageKey: imageKey || null,
          badgeText: `${station.name} Sponsor`,
          status: 'ACTIVE',
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: 'error', message: json.error?.message ?? 'Failed to save advertisement.' });
        return;
      }
      setAds((prev) => [json.data, ...prev]);
      setFeedback({
        type: 'success',
        message: `Published ${mediaType.toLowerCase()} advertisement for ${station.name}!`,
      });
      setTitle('');
      setDescription('');
      setImageUrl('');
      setImageKey('');
    } catch {
      setFeedback({ type: 'error', message: 'Network error saving advertisement.' });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (ad: AdvertisementDTO) => {
    const nextStatus = ad.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    const res = await fetch(`/api/stations/${station.id}/ads/${ad.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setAds((prev) => prev.map((a) => (a.id === ad.id ? json.data : a)));
    }
  };

  const handleDelete = async (adId: string) => {
    const res = await fetch(`/api/stations/${station.id}/ads/${adId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      setAds((prev) => prev.filter((a) => a.id !== adId));
      setFeedback({ type: 'success', message: 'Advertisement removed.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href={`/station/${station.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {station.name} Page
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            {station.name} — Station Ad Manager
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create and manage banner, image, or video advertisements displayed on this station&apos;s page.
          </p>
        </div>

        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus className="h-4 w-4" />
          {showForm ? 'Hide Form' : 'Add Station Ad'}
        </Button>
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
            <h2 className="text-base font-bold text-slate-900">
              Add New Advertisement for {station.name}
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ad Format *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'BANNER', label: 'Banner', icon: LayoutTemplate },
                    { value: 'IMAGE', label: 'Image Poster', icon: ImageIcon },
                    { value: 'VIDEO', label: 'Video Spot', icon: Film },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = mediaType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setMediaType(opt.value as AdMediaType)}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Headline / Title *
                </label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Weekend Live Event Sponsor or Product Launch Video"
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
                  placeholder="Short promotional message for listeners..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Page Placement
                </label>
                <Select
                  value={placementCode}
                  onChange={(e) => setPlacementCode(e.target.value as AdPlacementCode)}
                >
                  <option value="BELOW_PLAYER">Below Radio Player</option>
                  <option value="SIDEBAR">Station Sidebar</option>
                  <option value="TOP_BANNER">Top Banner</option>
                  <option value="BOTTOM_BANNER">Bottom Banner</option>
                </Select>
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

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Upload {mediaType === 'VIDEO' ? 'MP4 / WebM Video (up to 25MB)' : 'Banner / Image (PNG, JPG, WebP, GIF)'} or Paste URL
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept={
                      mediaType === 'VIDEO'
                        ? 'video/mp4,video/webm'
                        : 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm'
                    }
                    onChange={handleMediaUpload}
                    disabled={uploading}
                    className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700"
                  />
                  <Input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or paste image/video URL (e.g. https://.../promo.mp4)"
                    className="flex-1 min-w-60"
                  />
                </div>
                {uploading ? (
                  <p className="mt-1 text-xs text-indigo-600">Uploading to Neon Object Storage…</p>
                ) : null}
              </div>

              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button type="submit" disabled={submitting || uploading}>
                  {submitting ? 'Publishing...' : 'Publish Station Ad'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Your Station Advertisements ({ads.length})
        </h2>

        {ads.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-slate-500">
              No station-managed advertisements yet. Use the form above to add a banner, image, or video ad.
            </CardContent>
          </Card>
        ) : (
          ads.map((ad) => (
            <Card key={ad.id}>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Megaphone className="h-4 w-4 text-indigo-600" />
                    <span className="font-bold text-slate-900">{ad.title}</span>
                    <Badge variant="brand">{ad.mediaType}</Badge>
                    <Badge variant="neutral">{ad.placementCode}</Badge>
                    <button type="button" onClick={() => toggleStatus(ad)} className="cursor-pointer">
                      <Badge variant={ad.status === 'ACTIVE' ? 'live' : 'warn'}>{ad.status}</Badge>
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <span>{ad.impressionsCount} views</span>
                    <span>{ad.clicksCount} clicks</span>
                    <span className="font-semibold text-indigo-600">{ad.ctrPct}% CTR</span>
                    <button
                      type="button"
                      onClick={() => handleDelete(ad.id)}
                      aria-label={`Delete ${ad.title}`}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <AdBanner ad={ad} variant={ad.placementCode === 'SIDEBAR' ? 'sidebar' : 'inline'} />
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
