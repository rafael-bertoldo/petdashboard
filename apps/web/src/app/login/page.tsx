'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user, token } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!token || !user) return;
    router.replace(user.role === 'super_admin' ? '/admin' : '/');
  }, [token, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser?.role === 'super_admin') {
        router.replace('/admin');
      } else {
        router.replace('/');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      const status = err && typeof err === 'object' && 'status' in err ? (err as { status: number }).status : 0;
      if (status === 403 && message.toLowerCase().includes('locked')) {
        router.replace('/login/request-unlock');
        return;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-xl shadow-lg border border-slate-200 p-8"
      >
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Pet Dashboard</h1>
          <p className="text-slate-500 mt-1">Sign in to your account</p>
        </div>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
            {error}
          </div>
        )}
        <label className="block mb-2 text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@company.com"
          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-slate-400 focus:border-slate-400 outline-none"
        />
        <label className="block mb-2 text-sm font-medium text-slate-700">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="••••••••"
          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg mb-6 focus:ring-2 focus:ring-slate-400 focus:border-slate-400 outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-slate-800 text-white font-medium rounded-lg hover:bg-slate-700 disabled:opacity-50 transition"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="mt-4 text-center text-sm text-slate-500">
          <a href="/login/request-unlock" className="underline hover:text-slate-700">
            Account locked? Request unblock code
          </a>
        </p>
      </form>
    </div>
  );
}
