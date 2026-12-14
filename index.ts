export interface User {
  id: number | string;
  username: string;
  email: string;
  roleId?: number | string;
  role?: Role;
  createdAt: string;
}

export interface Role {
  id: number | string;
  name: string;
  description?: string;
  permissions?: Permission[];
}

export interface Permission {
  id: number | string;
  name: string;
  resource: string;
  action: string;
}

export interface Company {
  id: number;
  name: string;
  address?: string;
  registrationNumber?: string;
  phone?: string;
  email?: string;
  createdAt: string;
}

export interface NRCProcess {
  id: number;
  applicantName: string;
  nrcNumber?: string;
  fatherName?: string;
  birthDate?: string;
  gender?: string;
  nationality?: string;
  address?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  remarks?: string;
  companyId?: number;
  company?: Company;
  createdAt: string;
}

export interface MenuItem {
  id: number;
  name: string;
  path: string;
  icon?: string;
  parentId?: number;
  sortOrder: number;
}

export interface AuthUser {
  id: number | string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: Role;
}
