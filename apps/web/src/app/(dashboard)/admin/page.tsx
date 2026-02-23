export default function AdminOverviewPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">HR &amp; Admin</h1>
      <p className="text-slate-600 mb-4">
        Employee management, time tracking, absences, and payroll.
      </p>
      <ul className="list-disc list-inside text-slate-600 space-y-1">
        <li><strong>Employees</strong> – Hiring, termination, roles, salary and commission</li>
        <li><strong>Time tracking</strong> – Clock in/out and hours</li>
        <li><strong>Absences</strong> – Sick leave, time off, approval</li>
        <li><strong>Payroll</strong> – Salary and commission calculation (coming soon)</li>
      </ul>
    </div>
  );
}
