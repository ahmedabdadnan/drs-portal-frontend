import { http, HttpResponse } from "msw";
import { MOCK_COMPANIES } from "../fixtures/companies";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const companyHandlers = [
  // GET /api/companies/
  http.get("/api/companies/", async ({ request }) => {
    await delay();
    // In real API this would be filtered by user membership
    // For mock, return all companies
    return HttpResponse.json({
      count: MOCK_COMPANIES.length,
      next: null,
      previous: null,
      results: MOCK_COMPANIES,
    });
  }),

  // GET /api/companies/:id/
  http.get("/api/companies/:id/", async ({ params }) => {
    await delay();
    const company = MOCK_COMPANIES.find((c) => c.id === params.id);
    if (!company) {
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    }
    return HttpResponse.json(company);
  }),
];
