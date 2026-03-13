import { http, HttpResponse } from "msw";
import { MOCK_PROJECTS } from "../fixtures/projects";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const projectHandlers = [
  http.get("/api/projects/", async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const companyId = url.searchParams.get("company_id");
    const state = url.searchParams.get("state");

    let results = [...MOCK_PROJECTS];
    if (companyId) results = results.filter((p) => p.companyId === companyId);
    if (state) results = results.filter((p) => p.state === state);

    return HttpResponse.json({
      count: results.length,
      next: null,
      previous: null,
      results,
    });
  }),

  http.get("/api/projects/:id/", async ({ params }) => {
    await delay();
    const project = MOCK_PROJECTS.find((p) => p.id === params.id);
    if (!project)
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    return HttpResponse.json(project);
  }),
];
