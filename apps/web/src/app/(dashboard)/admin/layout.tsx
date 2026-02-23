'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const adminSectors = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/employees', label: 'Employees' },
  { href: '/admin/attendance', label: 'Time tracking' },
  { href: '/admin/absences', label: 'Absences' },
  { href: '/admin/payroll', label: 'Payroll' },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, token, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!token) {
      router.replace('/login');
      return;
    }
    if (user && user.role !== 'super_admin') {
      // stay on page but show access denied below
    }
  }, [loading, token, user, router]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  if (!token) {
    return null; // redirecting to login
  }

  if (user && user.role !== 'super_admin') {
    return (
      <div className="p-6">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <h2 className="font-semibold">Access denied</h2>
          <p className="text-sm mt-1">This area is only for super users (system contractors).</p>
          <Link href="/" className="text-sm underline mt-2 inline-block">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      <nav className="w-48 shrink-0 flex flex-col gap-1">
        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">
          HR &amp; Admin
        </p>
        {adminSectors.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`px-3 py-2 rounded-md text-sm ${
              pathname === href
                ? 'bg-slate-200 text-slate-900 font-medium'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
