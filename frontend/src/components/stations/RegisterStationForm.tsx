'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Megaphone, Radio } from 'lucide-react';
import { CategoryDTO, LocationTreeDTO, StationCardDTO } from '@/types/station';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/components/auth/AuthContext';
import { formatApiErrorMessage } from '@/lib/utils';

interface RegisterStationFormProps {
  categories: CategoryDTO[];
  locations: LocationTreeDTO;
}

export function RegisterStationForm({ categories, locations }: RegisterStationFormProps) {
  const { user, refreshUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredStation, setRegisteredStation] = useState<StationCardDTO | null>(null);

  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [organizationName, setOrganizationName] = useState('');

  const [stationName, setStationName] = useState('');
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
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [rightsAccepted, setRightsAccepted] = useState(false);

  const selectedCountry = locations.countries.find((c) => c.id === countryId);
  const states = selectedCountry?.states ?? [];
  const selectedState = states.find((s) => s.id === stateId);
  const cities = selectedState?.cities ?? [];

  const toggleCategory = (id: string) => {
    setCategoryIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...(user
          ? { organizationName: organizationName || undefined, phone: phone || undefined }
          : { ownerName, email, phone: phone || undefined, password, organizationName }),
        stationName,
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
        websiteUrl: websiteUrl || null,
        rightsDeclarationAccepted: rightsAccepted,
      };

      const res = await fetch('/api/station-applications/register-station', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(formatApiErrorMessage(json, 'Station registration failed.'));
        return;
      }

      await refreshUser();
      setRegisteredStation(json.data.station);
    } catch {
      setError('Network error submitting registration.');
    } finally {
      setSubmitting(false);
    }
  };

  if (registeredStation) {
    return (
      <Card>
        <CardContent className="space-y-5 p-8">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {registeredStation.name} Registered!
              </h2>
              <p className="text-sm text-slate-600">
                You are now signed in as the verified station owner. Status:{' '}
                <strong>{registeredStation.status}</strong> (awaiting admin approval to appear publicly in the directory).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/station/${registeredStation.slug}/ads`}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Megaphone className="h-4 w-4" />
              Add Advertisements for My Station
            </Link>
            <Link
              href={`/station/${registeredStation.slug}`}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Preview Station Page
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6 sm:p-8">
        {error ? (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!user ? (
            <div className="space-y-4 border-b border-slate-100 pb-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">1. Station Owner Account</h2>
                <Link href="/login" className="text-xs font-semibold text-indigo-600 hover:underline">
                  Already registered? Sign in →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Owner Full Name *
                  </label>
                  <Input
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Priya Verma"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Organization / Network Name
                  </label>
                  <Input
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Horizon Media Network"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email *
                  </label>
                  <Input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@yourstation.com"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Password *
                  </label>
                  <Input
                    required
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs text-indigo-900">
              Registering under signed-in account: <strong>{user.fullName}</strong> ({user.email})
            </div>
          )}

          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Radio className="h-4 w-4 text-indigo-600" />
              {user ? 'Station Details & Streaming URL' : '2. Radio Station Details & Streaming URL'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Station Name *
                </label>
                <Input
                  required
                  value={stationName}
                  onChange={(e) => setStationName(e.target.value)}
                  placeholder="Radio Horizon 98.3 FM"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Tagline
                </label>
                <Input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="24/7 Live Hits & City Updates"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Station Description *
                </label>
                <Textarea
                  required
                  rows={3}
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell listeners about your radio station's programming, hosts, and genres..."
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
                  Primary Language *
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
                  Genres / Categories *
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
                  Primary Streaming URL *
                </label>
                <Input
                  required
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  placeholder="https://stream.yourstation.com/live.mp3"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Stream Format
                </label>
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
                  Fallback Stream URL (Optional)
                </label>
                <Input
                  value={fallbackStreamUrl}
                  onChange={(e) => setFallbackStreamUrl(e.target.value)}
                  placeholder="https://backup.yourstation.com/live.mp3"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Official Website (Optional)
                </label>
                <Input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://yourstation.com"
                />
              </div>
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            <input
              required
              type="checkbox"
              checked={rightsAccepted}
              onChange={(e) => setRightsAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span>
              <strong>Broadcasting &amp; Branding Rights Declaration:</strong> I confirm I am the authorized owner or representative of this radio station and hold legal rights to stream its audio and display its branding on Panorama Group.
            </span>
          </label>

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? 'Submitting Station...' : 'Register Radio Station (Free Basic Listing)'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
