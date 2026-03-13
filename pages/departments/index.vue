<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  Building2,
  Search,
  Users,
  Clock,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-vue-next";
import { useAuthStore } from "../../stores/auth";
import type { Department } from "../../types/api";

const { locale } = useI18n();
const authStore = useAuthStore();

const departments = ref<Department[]>([]);
const loading = ref(true);
const search = ref("");

onMounted(async () => {
  try {
    const data = await $fetch<{ results: Department[] }>("/api/departments/", {
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    departments.value = data.results;
  } catch (err) {
    console.error("departments fetch failed:", err);
  } finally {
    loading.value = false;
  }
});

const filtered = computed(() => {
  if (!search.value.trim()) return departments.value;
  const q = search.value.trim().toLowerCase();
  return departments.value.filter(
    (d) =>
      d.name?.toLowerCase().includes(q) || d.nameEn?.toLowerCase().includes(q),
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

function deptName(d: Department) {
  return locale.value === "ar" ? d.name : d.nameEn;
}

const ArrowIcon = computed(() =>
  locale.value === "ar" ? ChevronLeft : ChevronRight,
);

// Generate a consistent color per department based on id
const colors = [
  { bg: "bg-violet-50 dark:bg-violet-900/20", icon: "text-violet-500" },
  { bg: "bg-blue-50 dark:bg-blue-900/20", icon: "text-blue-500" },
  { bg: "bg-emerald-50 dark:bg-emerald-900/20", icon: "text-emerald-500" },
  { bg: "bg-amber-50 dark:bg-amber-900/20", icon: "text-amber-500" },
  { bg: "bg-rose-50 dark:bg-rose-900/20", icon: "text-rose-500" },
];

function deptColor(id: string) {
  const index = id.charCodeAt(id.length - 1) % colors.length;
  return colors[index];
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-xl font-bold text-gray-900 dark:text-white">
        {{ locale === "ar" ? "الأقسام" : "Departments" }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
        {{ filtered.length }} {{ locale === "ar" ? "قسم" : "departments" }}
      </p>
    </div>

    <!-- Search -->
    <div
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm mb-4"
    >
      <div class="flex items-center gap-3 px-4 py-3">
        <Search class="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          v-model="search"
          type="text"
          :placeholder="
            locale === 'ar' ? 'بحث في الأقسام...' : 'Search departments...'
          "
          class="flex-1 bg-transparent text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 outline-none"
        />
        <button
          v-if="search"
          class="text-gray-400 hover:text-gray-600"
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
        v-for="i in 4"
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
      </div>
    </div>

    <!-- Department list -->
    <div
      v-else-if="filtered.length > 0"
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
    >
      <div
        v-for="dept in filtered"
        :key="dept.id"
        class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 dark:border-gray-800/60 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors group"
      >
        <!-- Icon -->
        <div
          :class="deptColor(dept.id).bg"
          class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        >
          <Building2 :class="deptColor(dept.id).icon" class="w-5 h-5" />
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <p
            class="text-sm font-semibold text-gray-900 dark:text-white truncate"
          >
            {{ deptName(dept) }}
          </p>
          <div class="flex items-center gap-3 mt-0.5">
            <span
              v-if="dept.memberCount !== undefined"
              class="text-xs text-gray-400 flex items-center gap-1"
            >
              <Users class="w-3 h-3" />
              {{ dept.memberCount }}
              {{ locale === "ar" ? "عضو" : "members" }}
            </span>
            <span
              v-if="dept.createdAt"
              class="text-xs text-gray-400 flex items-center gap-1"
            >
              <Clock class="w-3 h-3" />
              {{ formatDate(dept.createdAt) }}
            </span>
          </div>
        </div>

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
        <Building2 class="w-7 h-7 text-gray-300 dark:text-gray-700" />
      </div>
      <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
        {{ locale === "ar" ? "لا توجد أقسام" : "No departments found" }}
      </p>
    </div>
  </div>
</template>
