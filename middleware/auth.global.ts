import { useAuthStore } from "../stores/auth";

export default defineNuxtRouteMiddleware((to) => {
  // defineNuxtRouteMiddleware = the Nuxt equivalent of Next.js middleware.ts
  // 'to' is the route the user is navigating TO — like req.nextUrl in Next.js

  const authStore = useAuthStore();

  // Restore session from localStorage on every navigation
  // This handles the case where the user refreshes the page
  authStore.restoreSession();

  // Routes that don't need authentication
  const publicRoutes = ["/login", "/company-pick"];

  // If not authenticated and trying to access a protected route
  if (!authStore.isAuthenticated && !publicRoutes.includes(to.path)) {
    // navigateTo() = redirect() in Next.js
    return navigateTo("/login");
  }

  // If already authenticated and trying to access login, redirect to home
  if (authStore.isAuthenticated && to.path === "/login") {
    return navigateTo("/");
  }
});
