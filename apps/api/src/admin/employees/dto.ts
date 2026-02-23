export class CreateEmployeeDto {
  email!: string;
  name!: string;
  password!: string;
  role!: string;
  admissionDate!: string; // ISO date
  position?: string;
  department?: string;
  freelance?: boolean;
  salary?: number;
  commissionPercent?: number;
  notes?: string;
}

export const EMPLOYEE_STATUSES = ['active', 'inactive', 'vacation', 'medical_leave', 'other_leave'] as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];

export class UpdateEmployeeDto {
  name?: string;
  role?: string;
  position?: string;
  department?: string;
  freelance?: boolean;
  salary?: number;
  commissionPercent?: number;
  notes?: string;
  active?: boolean;
  /** Status do funcionário: active, inactive, vacation, medical_leave, other_leave */
  status?: EmployeeStatus;
}

export class TerminateEmployeeDto {
  terminationDate!: string; // ISO date
  terminationReason?: string;
}

export class CreateTimeEntryDto {
  employeeId!: string;
  date!: string; // ISO date
  clockIn!: string; // ISO datetime
  clockOut?: string;
  breakMinutes?: number;
  notes?: string;
}

export class UpdateTimeEntryDto {
  clockIn?: string;
  clockOut?: string;
  breakMinutes?: number;
  notes?: string;
}

export class CreateAbsenceDto {
  employeeId!: string;
  date!: string; // ISO date
  type!: string; // sick, leave, unpaid_leave, other
  reason?: string;
  approved?: boolean;
  notes?: string;
}

export class UpdateAbsenceDto {
  type?: string;
  reason?: string;
  approved?: boolean;
  notes?: string;
}
