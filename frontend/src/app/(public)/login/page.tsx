'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Radio, UserCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth/AuthContext';
import { formatApiErrorMessage } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'LISTENER' | 'STATION_OWNER'>('STATION_OWNER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        tab === 'login'
          ? { email, password }
          : { fullName, email, password, role };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(formatApiErrorMessage(json, 'Authentication failed.'));
        return;
      }

      const profile = await refreshUser();
      if (profile?.ownedStations[0]) {
        router.push(`/station/${profile.ownedStations[0].slug}/ads`);
      } else if (role === 'STATION_OWNER' && tab === 'register') {
        router.push('/register-station');
      } else {
        router.push('/');
      }
    } catch {
      setError('Network error communicating with backend.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoOwner = () => {
    setTab('login');
    setEmail('owner@mumbaibeats.example.org');
    setPassword('OwnerDemo123!');
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <Card>
        <CardContent className="space-y-6 p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <UserCheck className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {tab === 'login' ? 'Sign In to Panorama Group' : 'Create Account'}
              </h1>
              <p className="text-xs text-slate-500">
                Guest listening is always free — station owners sign in to manage ads.
              </p>
            </div>
          </div>

          {user ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Signed in as {user.fullName} ({user.role})
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {user.ownedStations.map((st) => (
                  <Link
                    key={st.id}
                    href={`/station/${st.slug}/ads`}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Manage Ads: {st.name}
                  </Link>
                ))}
                <Link
                  href="/register-station"
                  className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800"
                >
                  + Register New Station
                </Link>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                tab === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                tab === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Create Account
            </button>
          </div>

          {error ? (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' ? (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <Input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('STATION_OWNER')}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                        role === 'STATION_OWNER'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Radio Station Owner
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('LISTENER')}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                        role === 'LISTENER'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Listener
                    </button>
                  </div>
                </div>
              </>
            ) : null}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email *</label>
              <Input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@station.com"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password *
              </label>
              <Input
                required
                type="password"
                minLength={tab === 'register' ? 6 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading
                ? 'Please wait...'
                : tab === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </Button>
          </form>

          <div className="space-y-3 border-t border-slate-100 pt-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
              <div>
                <div className="font-semibold text-slate-800">Demo Station Owner Login</div>
                <div className="text-slate-500">Owns Mumbai Beats FM (Demo)</div>
              </div>
              <Button size="sm" variant="outline" onClick={fillDemoOwner}>
                Fill Demo Owner
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
              <div className="flex items-center gap-2 font-medium text-indigo-900">
                <Radio className="h-4 w-4 text-indigo-600" />
                New broadcaster? Self-register your station in 1 step
              </div>
              <Link
                href="/register-station"
                className="font-bold text-indigo-600 hover:underline"
              >
                Register Station →
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
