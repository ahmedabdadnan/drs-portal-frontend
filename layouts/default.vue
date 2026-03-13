<script setup lang="ts">
import { ref, computed } from "vue";
import {
  LayoutDashboard,
  FolderOpen,
  Upload,
  Cog,
  FolderKanban,
  Building2,
  ClipboardList,
  Settings,
  UserCircle,
  MessageSquare,
  Sun,
  Moon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  LogOut,
  TriangleAlert,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";

const { t, locale, setLocale } = useI18n();
const colorMode = useColorMode();
const authStore = useAuthStore();
const companyStore = useCompanyStore();

const isRTL = computed(() => locale.value === "ar");
const user = computed(() => authStore.user);
const company = computed(() => companyStore.currentCompany);
const isSuspended = computed(() => companyStore.isSuspended);

const sidebarOpen = ref(false);
const userDropdownOpen = ref(false);

const router = useRouter();
const route = useRoute();

const navItems = [
  { route: "/", icon: LayoutDashboard, key: "nav.dashboard" },
  { route: "/documents", icon: FolderOpen, key: "nav.documents" },
  { route: "/upload", icon: Upload, key: "nav.upload" },
  { route: "/ingestion", icon: Cog, key: "nav.ingestion" },
  { route: "/projects", icon: FolderKanban, key: "nav.projects" },
  { route: "/departments", icon: Building2, key: "nav.departments" },
  { route: "/audit", icon: ClipboardList, key: "nav.auditlog" },
  { route: "/settings", icon: Settings, key: "nav.settings" },
  { route: "/profile", icon: UserCircle, key: "nav.profile" },
];

function isActive(path: string) {
  if (path === "/") return route.path === "/";
  return route.path.startsWith(path);
}

const companyDotColor = computed(() => {
  const state = company.value?.state;
  if (state === "active") return "bg-emerald-500";
  if (state === "suspended") return "bg-amber-500";
  return "bg-gray-400";
});

const companyName = computed(() => {
  if (!company.value) return "...";
  return locale.value === "ar" ? company.value.name : company.value.nameEn;
});

const userName = computed(() => {
  if (!user.value) return "";
  return locale.value === "ar" ? user.value.name : user.value.nameEn;
});

function toggleTheme() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}

function toggleLang() {
  setLocale(locale.value === "ar" ? "en" : "ar");
}

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value;
}

function closeSidebar() {
  sidebarOpen.value = false;
}

async function handleLogout() {
  await $fetch("/api/auth/logout/", { method: "POST" }).catch(() => {});
  authStore.clearSession();
  companyStore.clearCompany();
  router.push("/login");
}

function goToCompanyPicker() {
  router.push("/company-pick");
}

const roleColors: Record<string, string> = {
  OWNER: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  ADMIN: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  MANAGER:
    "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200",
  MEMBER: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  VIEWER: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

const roleLabels: Record<string, Record<string, string>> = {
  ar: {
    OWNER: "مالك",
    ADMIN: "مسؤول",
    MANAGER: "مدير",
    MEMBER: "عضو",
    VIEWER: "مشاهد",
  },
  en: {
    OWNER: "Owner",
    ADMIN: "Admin",
    MANAGER: "Manager",
    MEMBER: "Member",
    VIEWER: "Viewer",
  },
};

const userRoleColor = computed(
  () => roleColors[user.value?.role ?? "VIEWER"] ?? roleColors.VIEWER,
);
const userRoleLabel = computed(
  () =>
    roleLabels[locale.value]?.[user.value?.role ?? "VIEWER"] ??
    user.value?.role ??
    "",
);
</script>

<template>
  <div :dir="isRTL ? 'rtl' : 'ltr'" class="h-full">
    <!-- ── SUSPENDED BANNER ─────────────────────────────────────────── -->
    <div
      v-if="isSuspended"
      class="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-white text-sm font-medium py-2 px-4 text-center flex items-center justify-center gap-2"
    >
      <TriangleAlert class="w-4 h-4" />
      {{ t("company.suspended.banner") }}
    </div>

    <!-- ── TOP NAVBAR ───────────────────────────────────────────────── -->
    <nav
      :class="isSuspended ? 'top-8' : 'top-0'"
      class="fixed left-0 right-0 z-40 h-14 flex items-center px-4 gap-3 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200/60 dark:border-gray-800/60 shadow-sm shadow-black/5"
    >
      <!-- Mobile toggle -->
      <button
        class="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
        @click="toggleSidebar"
      >
        <Menu class="w-4 h-4" />
      </button>

      <!-- Logo -->
      <NuxtLink to="/" class="flex items-center gap-2.5 flex-shrink-0">
        <div
          class="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center shadow-md shadow-violet-600/30"
        >
          <svg
            class="w-4 h-4 text-white"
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
        <span
          class="text-sm font-bold text-gray-900 dark:text-white hidden sm:block tracking-tight"
        >
          DRS
        </span>
      </NuxtLink>

      <!-- Company picker -->
      <button
        class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100/80 dark:bg-gray-800/80 hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:ring-1 hover:ring-violet-300 dark:hover:ring-violet-700 transition-all duration-200 min-w-0 max-w-[11rem]"
        @click="goToCompanyPicker"
      >
        <span
          :class="companyDotColor"
          class="w-2 h-2 rounded-full flex-shrink-0"
        ></span>
        <span
          class="truncate text-gray-700 dark:text-gray-200 font-medium text-xs"
        >
          {{ companyName }}
        </span>
        <ChevronDown class="w-3 h-3 text-gray-400 flex-shrink-0 ms-auto" />
      </button>

      <div class="flex-1" />

      <!-- Right controls -->
      <div class="flex items-center gap-1">
        <!-- Chat -->
        <NuxtLink
          to="/chat"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-md shadow-violet-600/25 hover:shadow-lg hover:shadow-violet-600/30 transition-all duration-200 flex-shrink-0"
        >
          <MessageSquare class="w-3.5 h-3.5" />
          <span class="hidden sm:block">{{ t("nav.chat") }}</span>
        </NuxtLink>

        <div class="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

        <!-- Language toggle -->
        <button
          class="w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold font-mono text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
          @click="toggleLang"
        >
          {{ locale === "ar" ? "EN" : "ع" }}
        </button>

        <!-- Theme toggle -->
        <button
          class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
          @click="toggleTheme"
        >
          <Sun v-if="colorMode.value === 'dark'" class="w-4 h-4" />
          <Moon v-else class="w-4 h-4" />
        </button>

        <div class="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

        <!-- User menu -->
        <div class="relative">
          <button
            class="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 flex items-center justify-center text-xs font-bold hover:bg-violet-200 dark:hover:bg-violet-800 ring-2 ring-transparent hover:ring-violet-300 dark:hover:ring-violet-700 transition-all duration-200"
            @click="userDropdownOpen = !userDropdownOpen"
          >
            {{ user?.avatar ?? "?" }}
          </button>

          <!-- Dropdown -->
          <Transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="opacity-0 scale-95 -translate-y-1"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 -translate-y-1"
          >
            <div
              v-show="userDropdownOpen"
              :class="isRTL ? 'left-0' : 'right-0'"
              class="absolute top-11 w-56 z-50 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-xl shadow-black/10 border border-gray-200/60 dark:border-gray-700/60 py-1.5 overflow-hidden"
            >
              <!-- User info -->
              <div
                class="px-4 py-3 border-b border-gray-100 dark:border-gray-700/60"
              >
                <p
                  class="text-xs font-semibold text-gray-900 dark:text-white truncate"
                >
                  {{ userName }}
                </p>
                <p class="text-xs text-gray-400 truncate mt-0.5" dir="ltr">
                  {{ user?.email }}
                </p>
                <span
                  :class="userRoleColor"
                  class="mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                >
                  {{ userRoleLabel }}
                </span>
              </div>

              <NuxtLink
                to="/profile"
                class="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                @click="userDropdownOpen = false"
              >
                <UserCircle class="w-4 h-4 text-gray-400" />
                {{ t("nav.profile") }}
              </NuxtLink>

              <div class="my-1 mx-3 h-px bg-gray-100 dark:bg-gray-700/60" />

              <button
                class="flex items-center gap-2.5 px-4 py-2.5 text-sm w-full text-start text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                @click="handleLogout"
              >
                <LogOut class="w-4 h-4" />
                {{ t("nav.logout") }}
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </nav>

    <!-- Click outside to close dropdown -->
    <div
      v-if="userDropdownOpen"
      class="fixed inset-0 z-30"
      @click="userDropdownOpen = false"
    />
    <!-- ── MOBILE OVERLAY — only on small screens ───────────────────── -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
      @click="closeSidebar"
    />

    <!-- ── SIDEBAR — v-if controlled, works on all screen sizes ─────── -->
    <aside
      v-if="sidebarOpen"
      :class="[
        isSuspended ? 'top-[3.5rem]' : 'top-14',
        isRTL ? 'right-0 border-l' : 'left-0 border-r',
      ]"
      class="fixed bottom-0 w-56 z-40 overflow-y-auto bg-white dark:bg-gray-900 border-gray-200/60 dark:border-gray-800/60"
    >
      <nav class="p-3 flex flex-col gap-0.5">
        <NuxtLink
          v-for="item in navItems"
          :key="item.route"
          :to="item.route"
          :class="
            isActive(item.route)
              ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
          "
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
          @click="
            () => {
              if (window.innerWidth < 1024) closeSidebar();
            }
          "
        >
          <component :is="item.icon" class="w-4 h-4 flex-shrink-0" />
          <span>{{ t(item.key) }}</span>
        </NuxtLink>
      </nav>
    </aside>

    <!-- ── MAIN CONTENT ──────────────────────────────────────────────── -->
    <main
      :class="[
        isSuspended ? 'mt-[7.5rem]' : 'mt-14',
        isRTL
          ? sidebarOpen
            ? 'lg:mr-56'
            : 'lg:mr-0'
          : sidebarOpen
            ? 'lg:ml-56'
            : 'lg:ml-0',
      ]"
      class="min-h-screen bg-gray-50 dark:bg-gray-950 transition-all duration-300"
    >
      <div class="p-4 md:p-6">
        <slot />
      </div>
    </main>
  </div>
</template>
