<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  FolderKanban,
  Search,
  Building2,
  Clock,
  FileText,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import type { Project } from "~/types/api";

const { locale } = useI18n();
const authStore = useAuthStore();
const router = useRouter();

const projects = ref<Project[]>([]);
const loading = ref(true);
const search = ref("");

onMounted(async () => {
  try {
    const data = await $fetch<{ results: Project[] }>("/api/projects/", {
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    projects.value = data.results;
  } catch (err) {
    console.error("projects fetch failed:", err);
  } finally {
    loading.value = false;
  }
});

const filtered = computed(() => {
  if (!search.value.trim()) return projects.value;
  const q = search.value.trim().toLowerCase();
  return projects.value.filter(
    (p) =>
      p.name?.toLowerCase().includes(q) || p.nameEn?.toLowerCase().includes(q),
  );
});

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(locale.value === "ar" ? "ar-SA" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function stateColor(state: string) {
  if (state === "active")
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
  if (state === "archived")
    return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
  return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
}

function stateLabel(state: string) {
  const labels: Record<string, Record<string, string>> = {
    active: { ar: "نشط", en: "Active" },
    archived: { ar: "مؤرشف", en: "Archived" },
    inactive: { ar: "غير نشط", en: "Inactive" },
  };
  return labels[state]?.[locale.value] ?? state;
}

function projectName(p: Project) {
  return locale.value === "ar" ? p.name : p.nameEn;
}

const ArrowIcon = computed(() =>
  locale.value === "ar" ? ChevronLeft : ChevronRight,
);
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-xl font-bold text-gray-900 dark:text-white">
        {{ locale === "ar" ? "المشاريع" : "Projects" }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
        {{ filtered.length }} {{ locale === "ar" ? "مشروع" : "projects" }}
      </p>
    </div>

    <!-- Search bar -->
    <div
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm mb-4"
    >
      <div class="flex items-center gap-3 px-4 py-3">
        <Search class="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          v-model="search"
          type="text"
          :placeholder="
            locale === 'ar' ? 'بحث في المشاريع...' : 'Search projects...'
          "
          class="flex-1 bg-transparent text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 outline-none"
        />
        <button
          v-if="search"
          class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          @click="search = ''"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- Skeleton -->
    <div
      v-if="loading"
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
    >
      <div
        v-for="i in 5"
        :key="i"
        class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 dark:border-gray-800 last:border-0 animate-pulse"
      >
        <div
          class="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex-shrink-0"
        />
        <div class="flex-1 space-y-2">
          <div class="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-1/3" />
          <div class="h-3 bg-gray-50 dark:bg-gray-800 rounded w-1/4" />
        </div>
        <div class="h-5 w-16 bg-gray-100 dark:bg-gray-800 rounded-full" />
      </div>
    </div>

    <!-- Project list -->
    <div
      v-else-if="filtered.length > 0"
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
    >
      <div
        v-for="project in filtered"
        :key="project.id"
        class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 dark:border-gray-800/60 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/40 cursor-pointer transition-colors group"
        @click="router.push(`/projects/${project.id}`)"
      >
        <!-- Icon -->
        <div
          class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0"
        >
          <FolderKanban class="w-5 h-5 text-blue-500" />
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <p
            class="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors"
          >
            {{ projectName(project) }}
          </p>
          <div class="flex items-center gap-3 mt-0.5">
            <span
              v-if="project.companyId"
              class="text-xs text-gray-400 flex items-center gap-1"
            >
              <Building2 class="w-3 h-3" />
              {{ project.companyId }}
            </span>
            <span
              v-if="project.createdAt"
              class="text-xs text-gray-400 flex items-center gap-1"
            >
              <Clock class="w-3 h-3" />
              {{ formatDate(project.createdAt) }}
            </span>
            <span
              v-if="project.documentCount !== undefined"
              class="text-xs text-gray-400 flex items-center gap-1"
            >
              <FileText class="w-3 h-3" />
              {{ project.documentCount }}
            </span>
          </div>
        </div>

        <!-- State badge -->
        <span
          :class="stateColor(project.state)"
          class="text-xs font-medium px-2.5 py-0.5 rounded-full flex-shrink-0"
        >
          {{ stateLabel(project.state) }}
        </span>

        <!-- Arrow -->
        <component
          :is="ArrowIcon"
          class="w-4 h-4 text-gray-300 dark:text-gray-700 group-hover:text-violet-400 transition-colors flex-shrink-0"
        />
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm flex flex-col items-center justify-center py-20 text-center"
    >
      <div
        class="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-4"
      >
        <FolderKanban class="w-7 h-7 text-gray-300 dark:text-gray-700" />
      </div>
      <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
        {{ locale === "ar" ? "لا توجد مشاريع" : "No projects found" }}
      </p>
    </div>
  </div>
</template>
