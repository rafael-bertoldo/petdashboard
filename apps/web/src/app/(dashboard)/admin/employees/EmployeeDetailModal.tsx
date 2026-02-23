'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/contexts/I18nContext';
import { DEPARTMENT_OPTIONS, EMPLOYEE_STATUS_OPTIONS, ROLE_OPTIONS } from './constants';

type Employee = {
  id: string;
  admissionDate: string;
  terminationDate: string | null;
  terminationReason: string | null;
  status: string;
  freelance: boolean;
  position: string | null;
  department: string | null;
  salary: unknown;
  commissionPercent: unknown;
  notes: string | null;
  user: { id: string; email: string; name: string; role: string; active: boolean };
};

type Props = {
  employeeId: string;
  onClose: () => void;
  onSuccess: () => void;
  onDeleted: () => void;
  api: (path: string, options?: RequestInit) => Promise<Response>;
};

function toNum(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return v;
  return '';
}

export function EmployeeDetailModal({ employeeId, onClose, onSuccess, onDeleted, api }: Props) {
  const { t } = useI18n();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showConfirmInactivate, setShowConfirmInactivate] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: '',
    status: '',
    position: '',
    department: '',
    freelance: false,
    admissionDate: '',
    salary: '',
    commissionPercent: '',
    notes: '',
  });

  useEffect(() => {
    let cancelled = false;
    api(`/admin/employees/${employeeId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load');
        return res.json();
      })
      .then((data: Employee) => {
        if (cancelled) return;
        setEmployee(data);
        setForm({
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          status: data.status ?? 'active',
          position: data.position ?? '',
          department: data.department ?? '',
          freelance: data.freelance ?? false,
          admissionDate: data.admissionDate.slice(0, 10),
          salary: toNum(data.salary),
          commissionPercent: toNum(data.commissionPercent),
          notes: data.notes ?? '',
        });
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load employee');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [employeeId, api]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!employee) return;
    setError('');
    setSaving(true);
    try {
      const res = await api(`/admin/employees/${employee.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          role: form.role,
          status: form.status || undefined,
          position: form.position.trim() || undefined,
          department: form.department || undefined,
          freelance: canFreelance ? form.freelance : undefined,
          salary: form.salary ? Number(form.salary) : undefined,
          commissionPercent: form.commissionPercent ? Number(form.commissionPercent) : undefined,
          notes: form.notes.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? 'Failed to update');
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
    } finally {
      setSaving(false);
    }
  }

  async function handleInactivate() {
    if (!employee) return;
    setError('');
    setDeleting(true);
    setShowConfirmInactivate(false);
    try {
      const res = await api(`/admin/employees/${employee.id}/terminate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          terminationDate: new Date().toISOString().slice(0, 10),
          terminationReason: 'Inactivated by administrator',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? 'Failed to inactivate');
      onDeleted();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to inactivate');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
        <div className="bg-white rounded-xl shadow-xl p-8" onClick={(e) => e.stopPropagation()}>
          <p className="text-slate-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
        <div className="bg-white rounded-xl shadow-xl p-8" onClick={(e) => e.stopPropagation()}>
          <p className="text-red-600">{error || 'Employee not found'}</p>
          <button type="button" onClick={onClose} className="mt-4 text-slate-600 underline">Close</button>
        </div>
      </div>
    );
  }

  const isTerminated = employee.status === 'inactive';
  const canFreelance = form.department === 'grooming' || form.department === 'daycare';
  const salaryLabel = canFreelance && form.freelance ? 'employees.salaryPerDay' : 'employees.salaryMonthly';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">{employee.user.name}</h2>
            <p className="text-sm text-slate-500">{employee.user.email}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg" aria-label="Close">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>
          )}
          {isTerminated && (
            <div className="p-3 rounded-lg bg-amber-50 text-amber-800 text-sm border border-amber-100">
              This employee has been removed from the system and cannot sign in.
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              disabled={isTerminated}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none disabled:bg-slate-100 disabled:text-slate-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email (username)</label>
            <input
              type="email"
              value={form.email}
              readOnly
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600"
            />
            <p className="text-xs text-slate-400 mt-0.5">Email cannot be changed here.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
              <select
                required
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                disabled={isTerminated}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none disabled:bg-slate-100"
              >
                {ROLE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                disabled={isTerminated}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none disabled:bg-slate-100"
              >
                {DEPARTMENT_OPTIONS.map((o) => (
                  <option key={o.value || 'empty'} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              disabled={isTerminated}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none disabled:bg-slate-100"
            >
              {EMPLOYEE_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          {canFreelance && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.freelance}
                onChange={(e) => setForm((f) => ({ ...f, freelance: e.target.checked }))}
                disabled={isTerminated}
                className="rounded border-slate-300 disabled:opacity-50"
              />
              {t('employees.freelance')}
            </label>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Admission date</label>
              <input
                type="date"
                value={form.admissionDate}
                readOnly
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Position</label>
              <input
                type="text"
                value={form.position}
                onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                disabled={isTerminated}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none disabled:bg-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t(salaryLabel)}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.salary}
                onChange={(e) => setForm((f) => ({ ...f, salary: e.target.value }))}
                disabled={isTerminated}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Commission %</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={form.commissionPercent}
                onChange={(e) => setForm((f) => ({ ...f, commissionPercent: e.target.value }))}
                disabled={isTerminated}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none disabled:bg-slate-100"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={2}
              disabled={isTerminated}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 outline-none resize-none disabled:bg-slate-100"
            />
          </div>
          <div className="flex flex-col gap-2 pt-2">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Close
              </button>
              {!isTerminated && (
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              )}
            </div>
            {!isTerminated && (
              <button
                type="button"
                onClick={() => setShowConfirmInactivate(true)}
                disabled={deleting}
                className="w-full py-2 border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50 disabled:opacity-50"
              >
                Inactivate
              </button>
            )}
          </div>
        </form>
      </div>

      {showConfirmInactivate && employee && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setShowConfirmInactivate(false)}>
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Inactivate employee</h3>
            <p className="text-slate-600 text-sm mb-6">
              Are you sure you want to inactivate <strong>{employee.user.name}</strong>? They will no longer be able to sign in to the system.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmInactivate(false)}
                className="flex-1 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInactivate}
                disabled={deleting}
                className="flex-1 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
              >
                {deleting ? 'Inactivating...' : 'Inactivate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
