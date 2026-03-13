import { http, HttpResponse } from "msw";
import { MOCK_INGESTION_JOBS } from "../fixtures/ingestions";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

let jobs = [...MOCK_INGESTION_JOBS];

export const ingestionHandlers = [
  // GET /api/ingestion/jobs/
  http.get("/api/ingestion/jobs/", async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const state = url.searchParams.get("state");
    let results = [...jobs];
    if (state) results = results.filter((j) => j.state === state);
    return HttpResponse.json({
      count: results.length,
      next: null,
      previous: null,
      results,
    });
  }),

  // GET /api/ingestion/jobs/:id/
  http.get("/api/ingestion/jobs/:id/", async ({ params }) => {
    await delay();
    const job = jobs.find((j) => j.id === params.id);
    if (!job)
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    return HttpResponse.json(job);
  }),

  // POST /api/ingestion/jobs/:id/retry/
  http.post("/api/ingestion/jobs/:id/retry/", async ({ params }) => {
    await delay(600);
    const job = jobs.find((j) => j.id === params.id);
    if (!job)
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });

    // Reset to processing
    job.state = "processing";
    job.progress = 0;
    job.retryCount += 1;
    job.lastError = null;
    job.updatedAt = new Date().toISOString();
    job.timeline.push({
      step: "retrying",
      status: "running",
      message: `Retry attempt ${job.retryCount}`,
      timestamp: new Date().toISOString(),
    });

    // Simulate completing after 3s
    setTimeout(() => {
      const j = jobs.find((j) => j.id === params.id);
      if (j && j.state === "processing") {
        j.state = "completed";
        j.progress = 100;
        j.timeline.push({
          step: "verified",
          status: "completed",
          message: "Retry succeeded",
          timestamp: new Date().toISOString(),
        });
      }
    }, 3000);

    return HttpResponse.json(job);
  }),
];
