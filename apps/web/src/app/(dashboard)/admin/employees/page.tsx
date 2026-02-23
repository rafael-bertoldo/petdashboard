'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import * as XLSX from 'xlsx';
import { CreateEmployeeModal } from './CreateEmployeeModal';
import { EmployeeDetailModal } from './EmployeeDetailModal';

const PAGE_SIZE = 10;
type SortKey = 'name' | 'department' | 'admissionDate' | 'status';
type SortOrder = 'asc' | 'desc';

const STATUS_I18N_KEYS: Record<string, string> = {
  active: 'employees.statusActive',
  inactive: 'employees.statusInactive',
  vacation: 'employees.statusVacation',
  medical_leave: 'employees.statusMedicalLeave',
  other_leave: 'employees.statusOtherLeave',
};

function StatusBadge({ status, label }: { status: string; label: string }) {
  const style =
    status === 'active'
      ? 'bg-green-100 text-green-800'
      : status === 'inactive'
        ? 'bg-slate-100 text-slate-600'
        : status === 'vacation'
          ? 'bg-blue-100 text-blue-800'
          : status === 'medical_leave'
            ? 'bg-amber-100 text-amber-800'
            : 'bg-violet-100 text-violet-800';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${style}`}>
      {label}
    </span>
  );
}

function SortHeader({
  label,
  sortKey,
  currentSortBy,
  currentSortOrder,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  currentSortBy: SortKey;
  currentSortOrder: SortOrder;
  onSort: (key: SortKey) => void;
}) {
  const isActive = currentSortBy === sortKey;
  return (
    <th className="text-left p-3 font-medium text-slate-700">
      <button type="button" onClick={() => onSort(sortKey)} className="inline-flex items-center gap-1 hover:text-slate-900">
        {label}
        {isActive && <span className="text-slate-400">{currentSortOrder === 'asc' ? ' ↑' : ' ↓'}</span>}
      </button>
    </th>
  );
}

type Employee = {
  id: string;
  admissionDate: string;
  terminationDate: string | null;
  status: string;
  freelance?: boolean;
  position: string | null;
  department: string | null;
  salary: unknown;
  commissionPercent: unknown;
  user: { id: string; email: string; name: string; role: string; active: boolean };
};

function escapeCsvCell(v: string): string {
  if (/[,"\n\r]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

function buildEmployeesCsv(rows: Employee[], locale: string): string {
  const statusLabels: Record<string, string> = {
    active: locale === 'pt-BR' ? 'Ativo' : 'Active',
    inactive: locale === 'pt-BR' ? 'Inativo' : 'Inactive',
    vacation: locale === 'pt-BR' ? 'Férias' : 'Vacation',
    medical_leave: locale === 'pt-BR' ? 'Licença médica' : 'Medical leave',
    other_leave: locale === 'pt-BR' ? 'Outro afastamento' : 'Other leave',
  };
  const headers = ['Name', 'Email', 'Department', 'Position', 'Status', 'Freelance', 'Admission date', 'Salary', 'Commission %'];
  const headerRow = headers.map(escapeCsvCell).join(',');
  const dataRows = rows.map((emp) => [
    emp.user.name,
    emp.user.email,
    emp.department ?? '',
    emp.position ?? '',
    statusLabels[emp.status] ?? emp.status,
    emp.freelance ? (locale === 'pt-BR' ? 'Sim' : 'Yes') : (locale === 'pt-BR' ? 'Não' : 'No'),
    emp.admissionDate,
    typeof emp.salary === 'number' ? String(emp.salary) : (emp.salary != null ? String(emp.salary) : ''),
    typeof emp.commissionPercent === 'number' ? String(emp.commissionPercent) : (emp.commissionPercent != null ? String(emp.commissionPercent) : ''),
  ].map(escapeCsvCell).join(','));
  return [headerRow, ...dataRows].join('\r\n');
}

function buildEmployeesExportRows(rows: Employee[], locale: string): Record<string, string | number>[] {
  const statusLabels: Record<string, string> = {
    active: locale === 'pt-BR' ? 'Ativo' : 'Active',
    inactive: locale === 'pt-BR' ? 'Inativo' : 'Inactive',
    vacation: locale === 'pt-BR' ? 'Férias' : 'Vacation',
    medical_leave: locale === 'pt-BR' ? 'Licença médica' : 'Medical leave',
    other_leave: locale === 'pt-BR' ? 'Outro afastamento' : 'Other leave',
  };
  return rows.map((emp) => ({
    Name: emp.user.name,
    Email: emp.user.email,
    Department: emp.department ?? '',
    Position: emp.position ?? '',
    Status: statusLabels[emp.status] ?? emp.status,
    Freelance: emp.freelance ? (locale === 'pt-BR' ? 'Sim' : 'Yes') : (locale === 'pt-BR' ? 'Não' : 'No'),
    'Admission date': emp.admissionDate,
    Salary: emp.salary != null && emp.salary !== '' ? Number(emp.salary) : '',
    'Commission %': emp.commissionPercent != null && emp.commissionPercent !== '' ? Number(emp.commissionPercent) : '',
  }));
}

export default function EmployeesPage() {
  const { api } = useAuth();
  const { t, locale } = useI18n();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [includeTerminated, setIncludeTerminated] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('admissionDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [total, setTotal] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) setExportMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchEmployees = useCallback(() => {
    setLoadError(null);
    const params = new URLSearchParams({
      includeTerminated: String(includeTerminated),
      page: String(page),
      limit: String(PAGE_SIZE),
      sortBy,
      sortOrder,
    });
    if (search.trim()) params.set('search', search.trim());
    api(`/admin/employees?${params}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = typeof data.message === 'string' ? data.message : 'Falha ao carregar funcionários.';
          throw new Error(msg);
        }
        setEmployees(Array.isArray(data.data) ? data.data : []);
        setTotal(typeof data.total === 'number' ? data.total : 0);
      })
      .catch((err) => {
        setEmployees([]);
        setTotal(0);
        setLoadError(err instanceof Error ? err.message : 'Falha ao carregar funcionários.');
      })
      .finally(() => setLoading(false));
  }, [api, includeTerminated, page, search, sortBy, sortOrder]);

  useEffect(() => {
    setLoading(true);
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [search, sortBy, sortOrder, includeTerminated]);

  const handleSort = useCallback((key: SortKey) => {
    setSortBy(key);
    setSortOrder((ord) => (sortBy === key && ord === 'asc' ? 'desc' : 'asc'));
  }, [sortBy]);

  const handleExport = useCallback((format: 'csv' | 'xlsx') => {
    setExportMenuOpen(false);
    setExporting(true);
    const params = new URLSearchParams({
      includeTerminated: String(includeTerminated),
      page: '1',
      limit: '10000',
      sortBy,
      sortOrder,
    });
    if (search.trim()) params.set('search', search.trim());
    const dateStr = new Date().toISOString().slice(0, 10);
    api(`/admin/employees?${params}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error('Export failed');
        const list = Array.isArray(data.data) ? data.data : [];
        if (format === 'csv') {
          const csv = buildEmployeesCsv(list, locale);
          const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `employees_${dateStr}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        } else {
          const rows = buildEmployeesExportRows(list, locale);
          const ws = XLSX.utils.json_to_sheet(rows);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Employees');
          XLSX.writeFile(wb, `employees_${dateStr}.xlsx`);
        }
      })
      .finally(() => setExporting(false));
  }, [api, includeTerminated, search, sortBy, sortOrder, locale]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h1 className="text-2xl font-bold text-slate-800">{t('employees.title')}</h1>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="search"
            placeholder={t('employees.searchPlaceholder')}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm w-48 focus:ring-2 focus:ring-slate-400 outline-none"
            aria-label={t('employees.searchPlaceholder')}
          />
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={includeTerminated}
              onChange={(e) => setIncludeTerminated(e.target.checked)}
            />
            {t('employees.includeTerminated')}
          </label>
          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setExportMenuOpen((o) => !o)}
              disabled={exporting || loading}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium disabled:opacity-50 inline-flex items-center gap-1"
            >
              {exporting ? t('employees.exporting') : t('employees.export')}
              <span className="text-slate-400" aria-hidden>▼</span>
            </button>
            {exportMenuOpen && (
              <div className="absolute top-full left-0 mt-1 py-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 min-w-[140px]">
                <button
                  type="button"
                  onClick={() => handleExport('csv')}
                  className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  {t('employees.exportCsv')}
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('xlsx')}
                  className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  {t('employees.exportXlsx')}
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 text-sm font-medium"
          >
            {t('employees.registerEmployee')}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">{t('employees.loading')}</p>
      ) : loadError ? (
        <div className="p-4 rounded-lg bg-red-50 border border-red-100">
          <p className="text-red-700 font-medium">{loadError}</p>
          <p className="text-sm text-red-600 mt-1">{t('employees.loadErrorHint')}</p>
          <button type="button" onClick={() => fetchEmployees()} className="mt-3 px-3 py-1.5 bg-red-100 text-red-800 rounded hover:bg-red-200 text-sm">{t('employees.tryAgain')}</button>
        </div>
      ) : employees.length === 0 ? (
        <p className="text-slate-500">{t('employees.noFound')}</p>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full min-w-[600px]">
            <thead className="bg-slate-100">
              <tr>
                <SortHeader label={t('employees.name')} sortKey="name" currentSortBy={sortBy} currentSortOrder={sortOrder} onSort={handleSort} />
                <SortHeader label={t('employees.sector')} sortKey="department" currentSortBy={sortBy} currentSortOrder={sortOrder} onSort={handleSort} />
                <th className="text-left p-3 font-medium text-slate-700">{t('employees.username')}</th>
                <SortHeader label={t('employees.admissionDate')} sortKey="admissionDate" currentSortBy={sortBy} currentSortOrder={sortOrder} onSort={handleSort} />
                <SortHeader label={t('employees.status')} sortKey="status" currentSortBy={sortBy} currentSortOrder={sortOrder} onSort={handleSort} />
                <th className="text-right p-3 font-medium text-slate-700 w-14">{t('employees.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id} className="border-t border-slate-200 hover:bg-slate-50/50">
                  <td className="p-3 font-medium text-slate-800">{emp.user.name}</td>
                  <td className="p-3 text-slate-600">{emp.department ?? '–'}</td>
                  <td className="p-3 text-slate-600">{emp.user.email}</td>
                  <td className="p-3 text-slate-600">
                    {new Date(emp.admissionDate).toLocaleDateString(locale === 'pt-BR' ? 'pt-BR' : 'en-US')}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={emp.status} label={t(STATUS_I18N_KEYS[emp.status] ?? 'employees.statusActive')} />
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDetailId(emp.id)}
                      className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                      title={t('employees.openDetails')}
                      aria-label={t('employees.openDetails')}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loadError && !loading && total > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            {t('employees.showing', { from: String(from), to: String(to), total: String(total) })}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
            >
              {t('employees.previous')}
            </button>
            <span className="text-sm text-slate-600">
              {t('employees.pageOf', { page: String(page), total: String(totalPages) })}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
            >
              {t('employees.next')}
            </button>
          </div>
        </div>
      )}

      {createOpen && (
        <CreateEmployeeModal
          onClose={() => setCreateOpen(false)}
          onSuccess={() => { fetchEmployees(); }}
          api={api}
        />
      )}

      {detailId && (
        <EmployeeDetailModal
          employeeId={detailId}
          onClose={() => setDetailId(null)}
          onSuccess={() => { fetchEmployees(); }}
          onDeleted={() => { fetchEmployees(); setDetailId(null); }}
          api={api}
        />
      )}
    </div>
  );
}
