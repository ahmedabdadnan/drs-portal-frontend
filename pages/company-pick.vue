<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";
import type { Company } from "~/types/api";

definePageMeta({ layout: "bare" });

const { t, locale, setLocale } = useI18n();
const colorMode = useColorMode();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const router = useRouter();

const companies = ref<Company[]>([]);
const loading = ref(true);
const selecting = ref<string | null>(null);

onMounted(async () => {
  try {
    const data = await $fetch<{ results: Company[] }>("/api/companies/", {
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    companies.value = data.results;
    companyStore.setAvailableCompanies(data.results);
  } catch (err) {
    companies.value = companyStore.availableCompanies;
  } finally {
    loading.value = false;
  }
});

async function selectCompany(company: Company) {
  if (company.state === "archived") return;
  selecting.value = company.id;
  await new Promise((r) => setTimeout(r, 300));
  companyStore.setCompany(company);
  router.push("/");
}

async function handleLogout() {
  await $fetch("/api/auth/logout/", { method: "POST" }).catch(() => {});
  authStore.clearSession();
  companyStore.clearCompany();
  router.push("/login");
}

function toggleLang() {
  setLocale(locale.value === "ar" ? "en" : "ar");
}

function toggleTheme() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}

function cardClass(company: Company) {
  if (company.state === "archived") {
    return "relative w-full text-start p-4 rounded-xl border-2 transition-all duration-200 border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed bg-white dark:bg-gray-800";
  }
  if (selecting.value === company.id) {
    return "relative w-full text-start p-4 rounded-xl border-2 transition-all duration-200 border-violet-500 bg-violet-50 dark:bg-violet-900/20 scale-[0.98]";
  }
  if (company.state === "suspended") {
    return "relative w-full text-start p-4 rounded-xl border-2 transition-all duration-200 border-amber-200 dark:border-amber-800 hover:border-amber-400 bg-white dark:bg-gray-800 cursor-pointer";
  }
  return "relative w-full text-start p-4 rounded-xl border-2 transition-all duration-200 border-gray-200 dark:border-gray-700 hover:border-violet-400 hover:shadow-md bg-white dark:bg-gray-800 cursor-pointer";
}

function stateDotClass(state: string) {
  if (state === "active") return "bg-emerald-500";
  if (state === "suspended") return "bg-amber-500";
  return "bg-gray-400";
}

function stateLabel(state: string) {
  if (state === "active") return t("company.active");
  if (state === "suspended") return t("company.suspended");
  return t("company.archived");
}

function stateLabelClass(state: string) {
  if (state === "active") return "text-emerald-600 dark:text-emerald-400";
  if (state === "suspended") return "text-amber-600 dark:text-amber-400";
  return "text-gray-400";
}
</script>

<template>
  <!-- Top controls -->
  <div
    :class="locale === 'ar' ? 'left-4' : 'right-4'"
    class="fixed top-4 flex items-center gap-2"
  >
    <button
      class="px-2 py-1 text-xs font-mono font-bold text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded hover:border-violet-400 transition-colors"
      @click="toggleLang"
    >
      {{ locale === "ar" ? "EN" : "ع" }}
    </button>
    <button
      class="p-1.5 text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded hover:border-violet-400 transition-colors"
      @click="toggleTheme"
    >
      <svg
        v-if="colorMode.value === 'dark'"
        class="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
        />
      </svg>
      <svg
        v-else
        class="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
        />
      </svg>
    </button>
  </div>

  <!-- Main content -->
  <div class="w-full max-w-md">
    <!-- Header -->
    <div class="text-center mb-8">
      <div
        class="w-14 h-14 rounded-2xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/30 mb-4 mx-auto"
      >
        <svg
          class="w-8 h-8 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      </div>
      <h1 class="text-xl font-bold text-gray-900 dark:text-white">
        {{ t("company.pick.title") }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
        {{ t("company.pick.subtitle") }}
      </p>
    </div>

    <!-- Skeleton loading -->
    <div v-if="loading" class="flex flex-col gap-3">
      <div
        v-for="i in 3"
        :key="i"
        class="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-100 dark:border-gray-700 animate-pulse"
      >
        <div class="flex items-center gap-3">
          <div class="w-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700"></div>
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
        </div>
        <div class="h-3 bg-gray-100 dark:bg-gray-600 rounded w-1/3 mt-3"></div>
      </div>
    </div>

    <!-- Company list -->
    <div v-else class="flex flex-col gap-3">
      <button
        v-for="company in companies"
        :key="company.id"
        :class="cardClass(company)"
        @click="selectCompany(company)"
      >
        <!-- Selecting spinner -->
        <div
          v-if="selecting === company.id"
          class="absolute inset-0 flex items-center justify-center bg-violet-50/80 dark:bg-violet-900/40 rounded-xl"
        >
          <svg
            class="w-5 h-5 text-violet-600 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            />
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </div>

        <!-- Company name + arrow -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3 min-w-0">
            <span
              :class="stateDotClass(company.state)"
              class="w-2 h-2 rounded-full shrink-0"
            ></span>
            <span class="font-semibold text-gray-900 dark:text-white truncate">
              {{ locale === "ar" ? company.name : company.nameEn }}
            </span>
          </div>
          <svg
            v-if="company.state !== 'archived'"
            class="w-4 h-4 text-gray-400 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>

        <!-- Code + state -->
        <div class="flex items-center gap-3 mt-2 ms-5">
          <span class="text-xs text-gray-400 font-mono" dir="ltr">
            {{ company.code }}
          </span>
          <span
            :class="stateLabelClass(company.state)"
            class="text-xs font-medium"
          >
            {{ stateLabel(company.state) }}
          </span>
        </div>

        <!-- Suspended warning -->
        <div
          v-if="company.state === 'suspended'"
          class="mt-3 ms-5 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5"
        >
          <span>⚠️</span>
          <span>{{ t("company.suspended.banner") }}</span>
        </div>
      </button>
    </div>

    <!-- Logout -->
    <div class="mt-6 text-center">
      <button
        class="text-sm text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
        @click="handleLogout"
      >
        {{ t("nav.logout") }}
      </button>
    </div>
  </div>
</template>
