import type { User } from "../../types/api";

export const MOCK_USERS: User[] = [
  {
    id: "u1",
    email: "admin@acme.com",
    name: "أحمد الراشدي",
    nameEn: "Ahmad Al-Rashidi",
    avatar: "AA",
    role: "OWNER",
  },
  {
    id: "u2",
    email: "manager@acme.com",
    name: "سارة المنصوري",
    nameEn: "Sara Al-Mansouri",
    avatar: "SM",
    role: "MANAGER",
  },
  {
    id: "u3",
    email: "member@acme.com",
    name: "خالد العمري",
    nameEn: "Khaled Al-Omari",
    avatar: "KO",
    role: "MEMBER",
  },
  {
    id: "u4",
    email: "viewer@acme.com",
    name: "نورة الزهراني",
    nameEn: "Nora Al-Zahrani",
    avatar: "NZ",
    role: "VIEWER",
  },
];
