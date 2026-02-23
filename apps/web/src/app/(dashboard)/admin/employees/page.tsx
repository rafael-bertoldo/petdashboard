'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

type Employee = {
  id: string;
  admissionDate: string;
  terminationDate: string | null;
  position: string | null;
  department: string | null;
  salary: number | null;
  commissionPercent: number | null;
  user: { id: string; email: string; name: string; role: string; active: boolean };
};

export default function EmployeesPage() {
  const { api } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [includeTerminated, setIncludeTerminated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api(`/admin/employees?includeTerminated=${includeTerminated}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setEmployees(data);
      })
      .catch(() => {
        if (!cancelled) setEmployees([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [api, includeTerminated]);

  if (loading) {
    return <p className="text-slate-500">Loading employees...</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Employees</h1>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={includeTerminated}
            onChange={(e) => setIncludeTerminated(e.target.checked)}
          />
          Include terminated
        </label>
      </div>
      {employees.length === 0 ? (
        <p className="text-slate-500">No employees yet. Create the first one from the API or add a UI form here.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left p-2 font-medium text-slate-700">Name</th>
                <th className="text-left p-2 font-medium text-slate-700">Email</th>
                <th className="text-left p-2 font-medium text-slate-700">Role</th>
                <th className="text-left p-2 font-medium text-slate-700">Department</th>
                <th className="text-left p-2 font-medium text-slate-700">Admission</th>
                <th className="text-left p-2 font-medium text-slate-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id} className="border-t border-slate-200">
                  <td className="p-2">{emp.user.name}</td>
                  <td className="p-2 text-slate-600">{emp.user.email}</td>
                  <td className="p-2">{emp.user.role}</td>
                  <td className="p-2">{emp.department ?? '–'}</td>
                  <td className="p-2">{new Date(emp.admissionDate).toLocaleDateString()}</td>
                  <td className="p-2">
                    {emp.user.active ? (
                      <span className="text-green-600">Active</span>
                    ) : (
                      <span className="text-slate-500">Terminated</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
