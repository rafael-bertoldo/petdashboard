export default function AttendancePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Time tracking</h1>
      <p className="text-slate-600">
        Clock in/out and daily hours per employee. Use the API <code className="bg-slate-100 px-1 rounded">GET /admin/time-entries?employeeId=...</code> or add a form here.
      </p>
    </div>
  );
}
