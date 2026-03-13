import { setupWorker } from "msw/browser";
import { authHandlers } from "./handlers/auth";
import { companyHandlers } from "./handlers/companies";
import { projectHandlers } from "./handlers/projects";
import { documentHandlers } from "./handlers/documents";
import { ingestionHandlers } from "./handlers/ingestion";
import { auditHandlers } from "./handlers/audit";
import { departmentHandlers } from "./handlers/departments";
import { settingsHandlers } from "./handlers/settings";

export const worker = setupWorker(
  ...authHandlers,
  ...companyHandlers,
  ...projectHandlers,
  ...documentHandlers,
  ...ingestionHandlers,
  ...auditHandlers,
  ...departmentHandlers,
  ...settingsHandlers,
);
