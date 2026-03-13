import { http, HttpResponse } from "msw";
import { MOCK_AUDIT_LOGS } from "../fixtures/audit";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const auditHandlers = [
  http.get("/api/audit/logs/", async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const companyId = url.searchParams.get("company_id");
    const search = url.searchParams.get("search")?.toLowerCase();

    let results = [...MOCK_AUDIT_LOGS];

    if (companyId) results = results.filter((l) => l.companyId === companyId);
    if (search) {
      results = results.filter(
        (l) =>
          l.actor.toLowerCase().includes(search) ||
          l.action.toLowerCase().includes(search) ||
          l.entityType.toLowerCase().includes(search),
      );
    }

    // Sort newest first — audit logs are always read in reverse chronological order
    results.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );

    return HttpResponse.json({
      count: results.length,
      next: null,
      previous: null,
      results,
    });
  }),
];
