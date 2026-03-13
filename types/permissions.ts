import type { Role } from "./api";

// Role hierarchy — order matters, index = weight
export const ROLE_HIERARCHY: Role[] = [
  "VIEWER",
  "MEMBER",
  "MANAGER",
  "ADMIN",
  "OWNER",
];

// Permission codes — mirrors the backend RBAC catalog
export type PermissionCode =
  | "documents.document.view"
  | "documents.document.upload"
  | "documents.document.archive"
  | "documents.document.restore"
  | "documents.version.upload"
  | "documents.version.revert"
  | "ingestion.job.view"
  | "ingestion.job.retry"
  | "audit.log.view"
  | "audit.log.export"
  | "companies.membership.view"
  | "companies.membership.assign_role"
  | "companies.settings.view"
  | "companies.settings.update"
  | "projects.project.view"
  | "projects.project.create"
  | "projects.project.archive";

// Minimum role required per permission
export const PERMISSION_ROLE_MAP: Record<PermissionCode, Role> = {
  "documents.document.view": "VIEWER",
  "documents.document.upload": "MEMBER",
  "documents.document.archive": "MANAGER",
  "documents.document.restore": "MANAGER",
  "documents.version.upload": "MEMBER",
  "documents.version.revert": "MANAGER",
  "ingestion.job.view": "VIEWER",
  "ingestion.job.retry": "ADMIN",
  "audit.log.view": "MANAGER",
  "audit.log.export": "ADMIN",
  "companies.membership.view": "VIEWER",
  "companies.membership.assign_role": "ADMIN",
  "companies.settings.view": "ADMIN",
  "companies.settings.update": "ADMIN",
  "projects.project.view": "VIEWER",
  "projects.project.create": "MANAGER",
  "projects.project.archive": "ADMIN",
};
