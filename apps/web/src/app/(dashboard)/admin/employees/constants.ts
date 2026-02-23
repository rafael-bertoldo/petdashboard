export const ROLE_OPTIONS = [
  { value: 'reception', label: 'Reception' },
  { value: 'store', label: 'Store' },
  { value: 'grooming', label: 'Grooming' },
  { value: 'daycare', label: 'Daycare' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'clinic', label: 'Clinic' },
  { value: 'admin', label: 'Admin' },
  { value: 'super_admin', label: 'Super Admin' },
] as const;

export const DEPARTMENT_OPTIONS = [
  { value: '', label: '–' },
  { value: 'reception', label: 'Reception' },
  { value: 'store', label: 'Store' },
  { value: 'grooming', label: 'Grooming' },
  { value: 'daycare', label: 'Daycare' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'clinic', label: 'Clinic' },
] as const;

export const EMPLOYEE_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'vacation', label: 'Férias' },
  { value: 'medical_leave', label: 'Licença médica' },
  { value: 'other_leave', label: 'Outro afastamento' },
] as const;
