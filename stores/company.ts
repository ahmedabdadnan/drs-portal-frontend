import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Company } from "../types/api";

export const useCompanyStore = defineStore("company", () => {
  // ─── State ────────────────────────────────────────────────────────────────
  const currentCompany = ref<Company | null>(null);
  const availableCompanies = ref<Company[]>([]);

  // ─── Getters ──────────────────────────────────────────────────────────────
  const companyId = computed(() => currentCompany.value?.id ?? null);
  const isSuspended = computed(
    () => currentCompany.value?.state === "suspended",
  );
  const isArchived = computed(() => currentCompany.value?.state === "archived");
  const hasCompany = computed(() => !!currentCompany.value);

  // ─── Actions ──────────────────────────────────────────────────────────────

  function setCompany(company: Company) {
    currentCompany.value = company;
    localStorage.setItem("drs_company_id", company.id);
    localStorage.setItem("drs_company", JSON.stringify(company));
  }

  function setAvailableCompanies(companies: Company[]) {
    availableCompanies.value = companies;
  }

  function restoreCompany() {
    // Called on app boot alongside restoreSession()
    const storedCompany = localStorage.getItem("drs_company");
    if (storedCompany) {
      currentCompany.value = JSON.parse(storedCompany);
    }
  }

  function clearCompany() {
    currentCompany.value = null;
    availableCompanies.value = [];
    localStorage.removeItem("drs_company_id");
    localStorage.removeItem("drs_company");
  }

  return {
    // State
    currentCompany,
    availableCompanies,
    // Getters
    companyId,
    isSuspended,
    isArchived,
    hasCompany,
    // Actions
    setCompany,
    setAvailableCompanies,
    restoreCompany,
    clearCompany,
  };
});
