import type { Department } from "../../types/api";

export const MOCK_DEPARTMENTS: Department[] = [
  {
    id: "d1",
    companyId: "c1",
    name: "تقنية المعلومات",
    nameEn: "Information Technology",
    state: "active",
    memberCount: 12,
    createdAt: "2024-01-10T09:00:00Z",
  },
  {
    id: "d2",
    companyId: "c1",
    name: "العمليات",
    nameEn: "Operations",
    state: "active",
    memberCount: 8,
    createdAt: "2024-01-10T09:00:00Z",
  },
  {
    id: "d3",
    companyId: "c1",
    name: "الموارد البشرية",
    nameEn: "Human Resources",
    state: "active",
    memberCount: 5,
    createdAt: "2024-01-10T09:00:00Z",
  },
  {
    id: "d4",
    companyId: "c2",
    name: "المالية",
    nameEn: "Finance",
    state: "active",
    memberCount: 7,
    createdAt: "2024-01-10T09:00:00Z",
  },
];
