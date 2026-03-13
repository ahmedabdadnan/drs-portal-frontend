import { http, HttpResponse } from "msw";
import type { CompanySettings } from "../../types/api";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

// In-memory settings store — persists for the session
let currentSettings: CompanySettings = {
  maxUploadSizeMb: 50,
  retentionDays: 365,
  allowGuestAccess: false,
  requireOcr: true,
  vectorDbUrl: "https://vector-db.internal:6333",
  ocrEngine: "tesseract-5",
};

export const settingsHandlers = [
  http.get("/api/settings/", async () => {
    await delay();
    return HttpResponse.json(currentSettings);
  }),

  http.patch("/api/settings/", async ({ request }) => {
    await delay(600);
    const body = (await request.json()) as Partial<CompanySettings>;
    currentSettings = { ...currentSettings, ...body };
    return HttpResponse.json(currentSettings);
  }),
];
