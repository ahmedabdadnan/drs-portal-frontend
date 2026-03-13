<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";
import type { LoginResponse } from "~/types/api";
const { t, locale, setLocale } = useI18n();

definePageMeta({ layout: "bare" });

const colorMode = useColorMode();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const router = useRouter();

// ─── Form State ───────────────────────────────────────────────────────────────
const email = ref("");
const loading = ref(false);
const errorMsg = ref("");

// ─── Handlers ─────────────────────────────────────────────────────────────────
async function handleLogin() {
  errorMsg.value = "";

  if (!email.value.trim()) {
    errorMsg.value = t("auth.error.notfound");
    return;
  }

  loading.value = true;

  try {
    // $fetch is Nuxt's built-in fetch utility — like axios but lighter.
    // MSW will intercept this request and return mock data.
    const data = await $fetch<LoginResponse>("/api/auth/login/", {
      method: "POST",
      body: { email: email.value.trim() },
    });

    // Store the session
    authStore.setSession(data.access, data.refresh, data.user);

    // Fetch available companies for this user
    const companiesData = await $fetch<{ results: any[] }>("/api/companies/", {
      headers: { Authorization: `Bearer ${data.access}` },
    });

    const companies = companiesData.results;
    companyStore.setAvailableCompanies(companies);

    // If only one company, select it automatically and go to dashboard
    // If multiple, let the user pick
    if (companies.length === 1) {
      companyStore.setCompany(companies[0]);
      router.push("/");
    } else {
      router.push("/company-pick");
    }
  } catch (err: any) {
    errorMsg.value = t("auth.error.notfound");
  } finally {
    // finally block = always runs whether success or error
    // Same as try/catch/finally in JavaScript — resets loading state
    loading.value = false;
  }
}

function toggleLang() {
  setLocale(locale.value === "ar" ? "en" : "ar");
}

function toggleTheme() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}
</script>

<template>
  <!-- Lang / Theme controls — top corner, direction-aware -->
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

  <!-- Login card -->
  <div class="w-full max-w-sm">
    <!-- Logo + title -->
    <div class="flex flex-col items-center mb-8">
      <div
        class="w-14 h-14 rounded-2xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/30 mb-4"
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
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>
      <h1 class="text-xl font-bold text-gray-900 dark:text-white text-center">
        {{ t("auth.login.title") }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1 text-center">
        {{ t("auth.login.subtitle") }}
      </p>
    </div>

    <!-- Form card -->
    <div
      class="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-6"
    >
      <!-- Error message -->
      <!--
        Transition is a Vue built-in component that animates
        elements entering and leaving the DOM.
        The name="fade" maps to CSS classes: .fade-enter-active etc.
        We define those below in <style>.
      -->
      <Transition name="fade">
        <div
          v-if="errorMsg"
          class="mb-4 px-3 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm border border-red-100 dark:border-red-800 flex items-center gap-2"
        >
          <svg
            class="w-4 h-4 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{{ errorMsg }}</span>
        </div>
      </Transition>

      <!-- Email field -->
      <div class="mb-4">
        <label
          class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5"
        >
          {{ t("auth.email.label") }}
        </label>
        <!--
          v-model is Vue's two-way binding — equivalent to:
          value={email} onChange={e => setEmail(e.target.value)}
          in React. It keeps the ref in sync with the input automatically.
        -->
        <input
          v-model="email"
          type="email"
          autocomplete="email"
          dir="ltr"
          :placeholder="t('auth.email.placeholder')"
          class="w-full px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:text-white transition-colors"
          @keydown.enter="handleLogin"
        />
      </div>

      <!-- Submit button -->
      <button
        :disabled="loading"
        class="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm shadow-violet-600/30 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        @click="handleLogin"
      >
        <span>{{
          loading ? t("auth.login.loading") : t("auth.login.btn")
        }}</span>
        <svg
          v-if="loading"
          class="w-4 h-4 animate-spin"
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
      </button>

      <!-- Dev hint -->
      <p
        class="mt-4 text-xs text-center text-gray-400 dark:text-gray-600 leading-relaxed"
        dir="ltr"
      >
        {{ t("auth.login.hint") }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
