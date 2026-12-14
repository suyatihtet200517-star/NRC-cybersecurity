import type { User, Role, Company, NRCProcess } from "@/types";

export const roles: Role[] = [
  { id: 1, name: "Admin", description: "Full system access" },
  { id: 2, name: "Manager", description: "Department management access" },
  { id: 3, name: "User", description: "Basic read/write access" },
  { id: 4, name: "Viewer", description: "Read-only access" },
];

export const users: User[] = [
  { id: 1, username: "admin", email: "admin@immigration.gov", roleId: 1, role: roles[0], createdAt: "2024-01-15" },
  { id: 2, username: "manager1", email: "manager1@immigration.gov", roleId: 2, role: roles[1], createdAt: "2024-02-20" },
  { id: 3, username: "officer1", email: "officer1@immigration.gov", roleId: 3, role: roles[2], createdAt: "2024-03-10" },
  { id: 4, username: "officer2", email: "officer2@immigration.gov", roleId: 3, role: roles[2], createdAt: "2024-04-05" },
  { id: 5, username: "viewer1", email: "viewer1@immigration.gov", roleId: 4, role: roles[3], createdAt: "2024-05-12" },
];

export const companies: Company[] = [
  { id: 1, name: "Myanmar Immigration Dept.", address: "Nay Pyi Taw", registrationNumber: "GOV-001", phone: "+95-1-234567", email: "info@immigration.gov", createdAt: "2024-01-01" },
  { id: 2, name: "Yangon Regional Office", address: "Yangon", registrationNumber: "GOV-002", phone: "+95-1-345678", email: "yangon@immigration.gov", createdAt: "2024-01-15" },
  { id: 3, name: "Mandalay Regional Office", address: "Mandalay", registrationNumber: "GOV-003", phone: "+95-2-456789", email: "mandalay@immigration.gov", createdAt: "2024-02-01" },
];

export const nrcProcesses: NRCProcess[] = [
  { id: 1, applicantName: "Aung Min", nrcNumber: "12/ThaGaKa(N)123456", fatherName: "U Kyaw", birthDate: "1990-05-15", gender: "Male", nationality: "Myanmar", address: "Yangon", status: "APPROVED", companyId: 2, company: companies[1], createdAt: "2024-06-01" },
  { id: 2, applicantName: "Thin Thin Aye", nrcNumber: "", fatherName: "U Maung", birthDate: "1995-08-22", gender: "Female", nationality: "Myanmar", address: "Mandalay", status: "PENDING", companyId: 3, company: companies[2], createdAt: "2024-06-15" },
  { id: 3, applicantName: "Zaw Win", nrcNumber: "5/MaRaNa(N)654321", fatherName: "U Hla", birthDate: "1988-12-03", gender: "Male", nationality: "Myanmar", address: "Nay Pyi Taw", status: "REJECTED", remarks: "Incomplete documents", companyId: 1, company: companies[0], createdAt: "2024-07-01" },
  { id: 4, applicantName: "Su Su Lwin", nrcNumber: "", fatherName: "U Than", birthDate: "2000-03-18", gender: "Female", nationality: "Myanmar", address: "Bago", status: "PENDING", companyId: 2, company: companies[1], createdAt: "2024-07-10" },
  { id: 5, applicantName: "Ko Ko Aung", nrcNumber: "7/PaKhaNa(N)789012", fatherName: "U Win", birthDate: "1992-11-07", gender: "Male", nationality: "Myanmar", address: "Sagaing", status: "APPROVED", companyId: 1, company: companies[0], createdAt: "2024-07-20" },
];
