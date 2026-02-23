'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

const sectors = [
  { href: '/', label: 'Home' },
  { href: '/recepcao', label: 'Reception' },
  { href: '/loja', label: 'Store' },
  { href: '/banho-tosa', label: 'Grooming' },
  { href: '/creche', label: 'Daycare' },
  { href: '/hotel', label: 'Hotel' },
  { href: '/clinica', label: 'Clinic' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="w-56 min-h-screen bg-slate-800 text-white p-4 flex flex-col">
      <h2 className="font-semibold text-slate-200 text-sm uppercase tracking-wider mb-4">
        Sectors
      </h2>
      <ul className="space-y-1 flex-1">
        {sectors.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className={`block px-3 py-2 rounded-md transition ${
                pathname === href
                  ? 'bg-slate-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
        {user?.role === 'super_admin' && (
          <>
            <li className="pt-2 mt-2 border-t border-slate-600">
              <span className="px-3 py-1 text-slate-400 text-xs uppercase">Admin</span>
            </li>
            <li>
              <Link
                href="/admin"
                className={`block px-3 py-2 rounded-md transition ${
                  pathname === '/admin' ? 'bg-slate-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                HR &amp; Employees
              </Link>
            </li>
          </>
        )}
      </ul>
      {user ? (
        <div className="pt-4 border-t border-slate-600">
          <p className="text-slate-400 text-sm truncate px-2" title={user.email}>
            {user.name}
          </p>
          <button
            type="button"
            onClick={() => logout()}
            className="mt-1 text-slate-500 hover:text-white text-sm"
          >
            Sign out
          </button>
        </div>
      ) : (
        <div className="pt-4 border-t border-slate-600">
          <Link href="/login" className="text-slate-400 hover:text-white text-sm">
            Sign in
          </Link>
        </div>
      )}
    </aside>
  );
}
