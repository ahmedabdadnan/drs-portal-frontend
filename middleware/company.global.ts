import { useCompanyStore } from "~/stores/company";
import { useAuthStore } from "~/stores/auth";

export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore();
  const companyStore = useCompanyStore();

  // Restore company from localStorage
  companyStore.restoreCompany();

  // Routes that don't require a company context
  const noCompanyRoutes = ["/login", "/company-pick"];

  // Skip check for public routes
  if (noCompanyRoutes.includes(to.path)) return;

  // If authenticated but no company selected, go to picker
  if (authStore.isAuthenticated && !companyStore.hasCompany) {
    return navigateTo("/company-pick");
  }
});
