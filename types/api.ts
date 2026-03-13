// ─── ENUMS ────────────────────────────────────────────────────────────────────

export type CompanyState = "active" | "suspended" | "archived";
export type ProjectState = "active" | "archived" | "suspended";
export type DepartmentState = "active" | "suspended";
export type Role = "OWNER" | "ADMIN" | "MANAGER" | "MEMBER" | "VIEWER";
export type MembershipState = "active" | "suspended" | "revoked";
export type OcrStatus = "pending" | "processing" | "completed" | "failed";
export type ChunkStatus = "pending" | "processing" | "completed" | "failed";
export type VectorStatus =
  | "pending"
  | "processing"
  | "verified"
  | "pushed"
  | "failed";
export type IngestionState =
  | "created"
  | "validating"
  | "scanning"
  | "ocr"
  | "chunking"
  | "embedding"
  | "vector_push"
  | "verified"
  | "failed"
  | "retrying"
  | "pending"
  | "processing"
  | "completed";

// ─── CORE ENTITIES ────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string; // Arabic display name
  nameEn: string; // English display name
  avatar: string; // initials e.g. "AA"
  role: Role;
}

export interface Company {
  id: string;
  name: string; // Arabic name
  nameEn: string; // English name
  code: string;
  state: CompanyState;
}

export interface Department {
  id: string;
  companyId: string;
  name: string; // Arabic name
  nameEn: string; // English name
  state: DepartmentState;
  memberCount?: number;
  createdAt?: string;
}

export interface Project {
  id: string;
  companyId: string;
  name: string; // Arabic name
  nameEn: string; // English name
  code: string;
  state: ProjectState;
  departmentIds: string[];
  documentCount?: number;
  createdAt?: string;
}

// ─── DOCUMENT ENTITIES ────────────────────────────────────────────────────────

export interface Document {
  id: string;
  companyId: string;
  projectId?: string;
  departmentId?: string;
  title: string; // English title
  titleAr?: string; // Arabic title
  state: "active" | "archived" | "draft";
  createdAt: string;
  currentVersionId: string | null;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  originalFileName: string;
  mimeType: string;
  ocrStatus: OcrStatus;
  chunkStatus: ChunkStatus;
  vectorStatus: VectorStatus;
  uploadedBy: string;
  createdAt: string;
  isCurrent: boolean;
}

// ─── INGESTION ────────────────────────────────────────────────────────────────

export interface IngestionTimelineEvent {
  step: string;
  status: "pending" | "running" | "completed" | "failed";
  message: string | null;
  timestamp: string;
}

export interface IngestionJob {
  id: string;
  documentId: string;
  documentVersionId: string;
  documentTitle?: string;
  state: IngestionState;
  progress?: number;
  retryCount: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  timeline: IngestionTimelineEvent[];
}

// ─── AUDIT ────────────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  companyId: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  correlationId: string;
  timestamp: string;
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────────

export interface CompanySettings {
  maxUploadSizeMb: number;
  retentionDays: number;
  allowGuestAccess: boolean;
  requireOcr: boolean;
  vectorDbUrl: string;
  ocrEngine: "tesseract-5" | "paddleocr" | "easyocr";
}

// ─── API RESPONSE WRAPPERS ────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  detail: string;
  code?: string;
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface TokenRefreshResponse {
  access: string;
}
