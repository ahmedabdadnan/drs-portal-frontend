import { http, HttpResponse } from "msw";
import { MOCK_DEPARTMENTS } from "../fixtures/departments";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const departmentHandlers = [
  http.get("/api/departments/", async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const companyId = url.searchParams.get("company_id");

    let results = [...MOCK_DEPARTMENTS];
    if (companyId) results = results.filter((d) => d.companyId === companyId);

    return HttpResponse.json({
      count: results.length,
      next: null,
      previous: null,
      results,
    });
  }),

  http.get("/api/departments/:id/", async ({ params }) => {
    await delay();
    const dept = MOCK_DEPARTMENTS.find((d) => d.id === params.id);
    if (!dept)
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    return HttpResponse.json(dept);
  }),
];
