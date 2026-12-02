'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { CategoryDTO, LocationTreeDTO } from '@/types/station';
import { Input, Select } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface ExploreFiltersProps {
  categories: CategoryDTO[];
  locations: LocationTreeDTO;
}

export function ExploreFilters({ categories, locations }: ExploreFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [country, setCountry] = useState(searchParams.get('country') ?? '');
  const [state, setState] = useState(searchParams.get('state') ?? '');
  const [city, setCity] = useState(searchParams.get('city') ?? '');
  const [language, setLanguage] = useState(searchParams.get('language') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [streamStatus, setStreamStatus] = useState(searchParams.get('streamStatus') ?? 'ALL');
  const [sort, setSort] = useState(searchParams.get('sort') ?? 'popular');

  const selectedCountry = locations.countries.find((c) => c.slug === country);
  const availableStates = selectedCountry?.states ?? [];
  const selectedState = availableStates.find((s) => s.slug === state);
  const availableCities = selectedState?.cities ?? [];

  const applyFilters = (overrides?: Record<string, string>) => {
    const next = {
      q,
      country,
      state,
      city,
      language,
      category,
      streamStatus,
      sort,
      ...overrides,
    };

    const params = new URLSearchParams();
    if (next.q.trim()) params.set('q', next.q.trim());
    if (next.country) params.set('country', next.country);
    if (next.state) params.set('state', next.state);
    if (next.city) params.set('city', next.city);
    if (next.language) params.set('language', next.language);
    if (next.category) params.set('category', next.category);
    if (next.streamStatus && next.streamStatus !== 'ALL') params.set('streamStatus', next.streamStatus);
    if (next.sort && next.sort !== 'popular') params.set('sort', next.sort);

    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : '/explore');
  };

  const resetAll = () => {
    setQ('');
    setCountry('');
    setState('');
    setCity('');
    setLanguage('');
    setCategory('');
    setStreamStatus('ALL');
    setSort('popular');
    router.push('/explore');
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        applyFilters();
      }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Filter className="h-4 w-4 text-indigo-600" />
          Filter Directory
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset filters
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search station name, city, or keyword..."
            className="pl-9"
          />
        </div>

        <Select
          value={category}
          aria-label="Filter by genre"
          onChange={(e) => {
            setCategory(e.target.value);
            applyFilters({ category: e.target.value });
          }}
        >
          <option value="">All Genres / Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name} ({cat.stationCount})
            </option>
          ))}
        </Select>

        <Select
          value={language}
          aria-label="Filter by language"
          onChange={(e) => {
            setLanguage(e.target.value);
            applyFilters({ language: e.target.value });
          }}
        >
          <option value="">All Languages</option>
          {locations.languages.map((lang) => (
            <option key={lang.id} value={lang.slug}>
              {lang.name} ({lang.stationCount})
            </option>
          ))}
        </Select>

        <Select
          value={country}
          aria-label="Filter by country"
          onChange={(e) => {
            const val = e.target.value;
            setCountry(val);
            setState('');
            setCity('');
            applyFilters({ country: val, state: '', city: '' });
          }}
        >
          <option value="">All Countries</option>
          {locations.countries.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name} ({c.stationCount})
            </option>
          ))}
        </Select>

        <Select
          value={state}
          aria-label="Filter by state"
          disabled={!country || availableStates.length === 0}
          onChange={(e) => {
            const val = e.target.value;
            setState(val);
            setCity('');
            applyFilters({ state: val, city: '' });
          }}
        >
          <option value="">All States</option>
          {availableStates.map((s) => (
            <option key={s.id} value={s.slug}>
              {s.name}
            </option>
          ))}
        </Select>

        <Select
          value={city}
          aria-label="Filter by city"
          disabled={!state || availableCities.length === 0}
          onChange={(e) => {
            const val = e.target.value;
            setCity(val);
            applyFilters({ city: val });
          }}
        >
          <option value="">All Cities</option>
          {availableCities.map((ct) => (
            <option key={ct.id} value={ct.slug}>
              {ct.name}
            </option>
          ))}
        </Select>

        <div className="flex gap-2">
          <Select
            value={streamStatus}
            aria-label="Filter by stream availability"
            onChange={(e) => {
              const val = e.target.value;
              setStreamStatus(val);
              applyFilters({ streamStatus: val });
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ONLINE">Live Online Only</option>
            <option value="UNSTABLE">Unstable</option>
            <option value="UNTESTED">Untested</option>
          </Select>

          <Select
            value={sort}
            aria-label="Sort stations"
            onChange={(e) => {
              const val = e.target.value;
              setSort(val);
              applyFilters({ sort: val });
            }}
          >
            <option value="popular">Popular</option>
            <option value="recent">Recently Added</option>
            <option value="alphabetical">A–Z</option>
          </Select>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <Button type="submit" size="sm">
          Apply Search &amp; Filters
        </Button>
      </div>
    </form>
  );
}
