import Link from 'next/link';

const sectors = [
  { href: '/recepcao', label: 'Reception' },
  { href: '/loja', label: 'Store' },
  { href: '/banho-tosa', label: 'Grooming' },
  { href: '/creche', label: 'Daycare' },
  { href: '/hotel', label: 'Hotel' },
  { href: '/clinica', label: 'Clinic' },
];

export default function DashboardHomePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Home</h1>
      <p className="text-slate-600 mb-6">Choose a sector to get started</p>
      <div className="flex flex-wrap gap-3">
        {sectors.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="px-4 py-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300 transition"
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
