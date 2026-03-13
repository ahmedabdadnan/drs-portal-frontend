import { http, HttpResponse } from "msw";
import { MOCK_DOCUMENTS, MOCK_DOCUMENT_VERSIONS } from "../fixtures/documents";
import type { Document } from "../../types/api";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

// In-memory mutable copy so uploads persist during session
let documents = [...MOCK_DOCUMENTS];

export const documentHandlers = [
  // GET /api/documents/?company_id=x&project_id=x&is_archived=x
  http.get("/api/documents/", async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const companyId = url.searchParams.get("company_id");
    const projectId = url.searchParams.get("project_id");
    const isArchived = url.searchParams.get("is_archived");

    let results = [...documents];
    if (companyId) results = results.filter((d) => d.company_id === companyId);
    if (projectId) results = results.filter((d) => d.project_id === projectId);
    if (isArchived !== null) {
      results = results.filter(
        (d) => d.is_archived === (isArchived === "true"),
      );
    }

    return HttpResponse.json({
      count: results.length,
      next: null,
      previous: null,
      results,
    });
  }),

  // GET /api/documents/:id/
  http.get("/api/documents/:id/", async ({ params }) => {
    await delay();
    const doc = documents.find((d) => d.id === params.id);
    if (!doc)
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    return HttpResponse.json(doc);
  }),

  // GET /api/documents/:id/versions/
  http.get("/api/documents/:id/versions/", async ({ params }) => {
    await delay();
    const versions = MOCK_DOCUMENT_VERSIONS.filter(
      (v) => v.document_id === params.id,
    );
    return HttpResponse.json({
      count: versions.length,
      next: null,
      previous: null,
      results: versions,
    });
  }),

  // POST /api/documents/
  http.post("/api/documents/", async ({ request }) => {
    await delay(600);
    const body = (await request.json()) as Partial<Document>;
    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      company_id: body.company_id ?? "",
      project_id: body.project_id ?? "",
      department_id: body.department_id ?? "",
      title: body.title ?? "",
      titleEn: body.titleEn ?? "",
      categories: body.categories ?? [],
      tags: body.tags ?? [],
      is_archived: false,
      current_version_id: null,
    };
    documents.push(newDoc);
    return HttpResponse.json(newDoc, { status: 201 });
  }),
];
