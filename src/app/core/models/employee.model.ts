export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string | null;
  jobTitle: string | null;
  hireDate: string | null;
  addressStreet: string | null;
  addressCity: string | null;
  addressPostalCode: string | null;
  salary: number | null;
}

export interface EmployeeRequest {
  name: string;
  email: string;
  phone: string;
  department: string | null;
  jobTitle: string | null;
  hireDate: string | null;
  addressStreet: string | null;
  addressCity: string | null;
  addressPostalCode: string | null;
  salary: number | null;
}
