'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function RequestUnlockPage() {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/request-unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? 'Request failed');
      setMessage(data.message ?? 'If this email is registered and locked, you will receive an unblock code.');
      setStep('code');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? 'Invalid or expired code.');
      router.replace('/login?unlocked=1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired code.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-slate-200 p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Account locked</h1>
          <p className="text-slate-500 mt-1">
            {step === 'email'
              ? 'Enter your email to receive an unblock code'
              : 'Enter the code sent to your email'}
          </p>
        </div>

        {step === 'email' ? (
          <form onSubmit={handleRequestCode}>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
                {error}
              </div>
            )}
            <label className="block mb-2 text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@company.com"
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-slate-400 focus:border-slate-400 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-slate-800 text-white font-medium rounded-lg hover:bg-slate-700 disabled:opacity-50 transition"
            >
              {loading ? 'Sending...' : 'Send unblock code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleUnlock}>
            {message && (
              <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-800 text-sm border border-green-100">
                {message}
              </div>
            )}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
                {error}
              </div>
            )}
            <input type="hidden" value={email} readOnly />
            <label className="block mb-2 text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              readOnly
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg mb-4 bg-slate-50 text-slate-600"
            />
            <label className="block mb-2 text-sm font-medium text-slate-700">Unblock code</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              required
              placeholder="000000"
              maxLength={6}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg mb-4 font-mono text-lg tracking-widest text-center focus:ring-2 focus:ring-slate-400 focus:border-slate-400 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-slate-800 text-white font-medium rounded-lg hover:bg-slate-700 disabled:opacity-50 transition"
            >
              {loading ? 'Unlocking...' : 'Unlock account'}
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-sm text-slate-500">
          <a href="/login" className="underline hover:text-slate-700">
            Back to sign in
          </a>
        </p>
      </div>
    </div>
  );
}
