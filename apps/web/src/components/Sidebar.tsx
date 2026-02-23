'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';

const sectorKeys = [
  { href: '/', key: 'common.home' },
  { href: '/recepcao', key: 'common.reception' },
  { href: '/loja', key: 'common.store' },
  { href: '/banho-tosa', key: 'common.grooming' },
  { href: '/creche', key: 'common.daycare' },
  { href: '/hotel', key: 'common.hotel' },
  { href: '/clinica', key: 'common.clinic' },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t, locale, setLocale } = useI18n();

  return (
    <aside className="w-56 min-h-screen bg-slate-800 text-white p-4 flex flex-col">
      <h2 className="font-semibold text-slate-200 text-sm uppercase tracking-wider mb-4">
        {t('common.sectors')}
      </h2>
      <ul className="space-y-1 flex-1">
        {sectorKeys.map(({ href, key }) => (
          <li key={href}>
            <Link
              href={href}
              className={`block px-3 py-2 rounded-md transition ${
                pathname === href
                  ? 'bg-slate-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {t(key)}
            </Link>
          </li>
        ))}
        {user?.role === 'super_admin' && (
          <>
            <li className="pt-2 mt-2 border-t border-slate-600">
              <span className="px-3 py-1 text-slate-400 text-xs uppercase">{t('common.admin')}</span>
            </li>
            <li>
              <Link
                href="/admin"
                className={`block px-3 py-2 rounded-md transition ${
                  pathname === '/admin' ? 'bg-slate-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {t('common.hrEmployees')}
              </Link>
            </li>
          </>
        )}
      </ul>
      <div className="pt-4 border-t border-slate-600 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-xs uppercase">{t('common.language')}</span>
          <div className="flex rounded overflow-hidden border border-slate-600">
            <button
              type="button"
              onClick={() => setLocale('en-US')}
              className={`px-2 py-1 text-sm ${locale === 'en-US' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
              aria-pressed={locale === 'en-US'}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('pt-BR')}
              className={`px-2 py-1 text-sm ${locale === 'pt-BR' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
              aria-pressed={locale === 'pt-BR'}
            >
              PT
            </button>
          </div>
        </div>
      </div>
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
            {t('common.signOut')}
          </button>
        </div>
      ) : (
        <div className="pt-4 border-t border-slate-600">
          <Link href="/login" className="text-slate-400 hover:text-white text-sm">
            {t('common.signIn')}
          </Link>
        </div>
      )}
    </aside>
  );
}
