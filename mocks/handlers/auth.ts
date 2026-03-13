import { http, HttpResponse } from "msw";
import { MOCK_USERS } from "../fixtures/users";
import { MOCK_COMPANIES } from "../fixtures/companies";

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export const authHandlers = [
  // POST /api/auth/login/
  http.post("/api/auth/login/", async ({ request }) => {
    await delay();
    const body = (await request.json()) as { email: string };
    const user = MOCK_USERS.find((u) => u.email === body.email);

    if (!user) {
      return HttpResponse.json(
        { detail: "Email not found", code: "user_not_found" },
        { status: 404 },
      );
    }

    return HttpResponse.json({
      access: `mock-access-token-${user.id}`,
      refresh: `mock-refresh-token-${user.id}`,
      user,
    });
  }),

  // POST /api/auth/logout/
  http.post("/api/auth/logout/", async () => {
    await delay(200);
    return HttpResponse.json({ detail: "Logged out" });
  }),

  // POST /api/auth/token/refresh/
  http.post("/api/auth/token/refresh/", async ({ request }) => {
    await delay(200);
    const body = (await request.json()) as { refresh: string };
    return HttpResponse.json({
      access: `mock-access-token-refreshed-${Date.now()}`,
    });
  }),

  // GET /api/auth/me/
  http.get("/api/auth/me/", async ({ request }) => {
    await delay();
    const auth = request.headers.get("Authorization") ?? "";
    const userId = auth.replace("Bearer mock-access-token-", "");
    const user = MOCK_USERS.find((u) => u.id === userId);

    if (!user) {
      return HttpResponse.json({ detail: "Unauthorized" }, { status: 401 });
    }

    return HttpResponse.json(user);
  }),
];
