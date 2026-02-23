export default function AbsencesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Absences</h1>
      <p className="text-slate-600">
        Sick leave, time off, and approval. Use the API <code className="bg-slate-100 px-1 rounded">GET /admin/absences?employeeId=...</code> or add a form here.
      </p>
    </div>
  );
}
