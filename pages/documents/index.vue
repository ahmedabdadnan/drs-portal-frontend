<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  FileText,
  Search,
  Filter,
  Upload,
  Eye,
  Clock,
  Building2,
  FolderKanban,
  ChevronDown,
  X,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";
import type { Document } from "~/types/api";

const { t, locale } = useI18n();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const router = useRouter();

// ─── Data ──────────────────────────────────────────────────────────────────
const documents = ref<Document[]>([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const data = await $fetch<{ results: Document[] }>("/api/documents/", {
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    documents.value = data.results;
  } catch (err) {
    console.error("documents fetch failed:", err);
  } finally {
    loading.value = false;
  }
});

// ─── Filters ───────────────────────────────────────────────────────────────
const search = ref("");
const stateFilter = ref<string>("all");
const showFilters = ref(false);

const stateOptions = [
  { value: "all", label: { ar: "الكل", en: "All" } },
  { value: "active", label: { ar: "نشط", en: "Active" } },
  { value: "archived", label: { ar: "مؤرشف", en: "Archived" } },
  { value: "draft", label: { ar: "مسودة", en: "Draft" } },
];

const filtered = computed(() => {
  let list = documents.value;

  if (stateFilter.value !== "all") {
    list = list.filter((d) => d.state === stateFilter.value);
  }

  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase();
    list = list.filter(
      (d) =>
        d.title?.toLowerCase().includes(q) ||
        d.titleAr?.toLowerCase().includes(q),
    );
  }

  return list;
});

const activeFilterCount = computed(
  () => (stateFilter.value !== "all" ? 1 : 0) + (search.value.trim() ? 1 : 0),
);

function clearFilters() {
  search.value = "";
  stateFilter.value = "all";
}

// ─── Helpers ───────────────────────────────────────────────────────────────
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
    draft: { ar: "مسودة", en: "Draft" },
  };
  return labels[state]?.[locale.value] ?? state;
}

function docTitle(doc: Document) {
  return locale.value === "ar" && doc.titleAr ? doc.titleAr : doc.title;
}
</script>

<template>
  <div class="max-w-6xl mx-auto">
    <!-- ── HEADER ─────────────────────────────────────────────────── -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">
          {{ t("nav.documents") }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {{ filtered.length }}
          {{ locale === "ar" ? "مستند" : "documents" }}
        </p>
      </div>

      <button
        class="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-md shadow-violet-600/25 transition-all duration-200"
        @click="router.push('/upload')"
      >
        <Upload class="w-4 h-4" />
        <span class="hidden sm:block">{{ t("nav.upload") }}</span>
      </button>
    </div>

    <!-- ── SEARCH + FILTER BAR ────────────────────────────────────── -->
    <div
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm mb-4 overflow-hidden"
    >
      <div class="flex items-center gap-3 px-4 py-3">
        <!-- Search -->
        <div class="flex-1 flex items-center gap-2">
          <Search class="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            v-model="search"
            type="text"
            :placeholder="
              locale === 'ar' ? 'بحث في المستندات...' : 'Search documents...'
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

        <div class="w-px h-5 bg-gray-200 dark:bg-gray-700" />

        <!-- Filter toggle -->
        <button
          :class="
            showFilters
              ? 'text-violet-600 dark:text-violet-400'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          "
          class="flex items-center gap-1.5 text-sm font-medium transition-colors"
          @click="showFilters = !showFilters"
        >
          <Filter class="w-4 h-4" />
          <span class="hidden sm:block">
            {{ locale === "ar" ? "تصفية" : "Filter" }}
          </span>
          <!-- Active filter count badge -->
          <span
            v-if="activeFilterCount > 0"
            class="w-4 h-4 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center"
          >
            {{ activeFilterCount }}
          </span>
        </button>

        <!-- Clear filters -->
        <button
          v-if="activeFilterCount > 0"
          class="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
          @click="clearFilters"
        >
          <X class="w-3 h-3" />
          {{ locale === "ar" ? "مسح" : "Clear" }}
        </button>
      </div>

      <!-- Filter panel -->
      <div
        v-if="showFilters"
        class="px-4 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex flex-wrap gap-3"
      >
        <!-- State filter -->
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-500 dark:text-gray-400 font-medium">
            {{ locale === "ar" ? "الحالة" : "Status" }}
          </span>
          <div class="flex items-center gap-1">
            <button
              v-for="opt in stateOptions"
              :key="opt.value"
              :class="
                stateFilter === opt.value
                  ? 'bg-violet-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
              "
              class="px-3 py-1 rounded-lg text-xs font-medium transition-all"
              @click="stateFilter = opt.value"
            >
              {{ opt.label[locale as "ar" | "en"] }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── SKELETON ───────────────────────────────────────────────── -->
    <div
      v-if="loading"
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
    >
      <div
        v-for="i in 6"
        :key="i"
        class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 dark:border-gray-800 animate-pulse last:border-0"
      >
        <div
          class="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-800 flex-shrink-0"
        />
        <div class="flex-1 space-y-2">
          <div class="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-2/5" />
          <div class="h-3 bg-gray-50 dark:bg-gray-800/60 rounded w-1/4" />
        </div>
        <div class="h-5 w-16 bg-gray-100 dark:bg-gray-800 rounded-full" />
      </div>
    </div>

    <!-- ── DOCUMENT LIST ──────────────────────────────────────────── -->
    <div
      v-else-if="filtered.length > 0"
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
    >
      <div
        v-for="doc in filtered"
        :key="doc.id"
        class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 dark:border-gray-800/60 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/40 cursor-pointer transition-colors group"
        @click="router.push(`/documents/${doc.id}`)"
      >
        <!-- Icon -->
        <div
          class="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center flex-shrink-0"
        >
          <FileText class="w-4 h-4 text-violet-500" />
        </div>

        <!-- Info -->
        <div class="min-w-0 flex-1">
          <p
            class="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors"
          >
            {{ docTitle(doc) }}
          </p>
          <div class="flex items-center gap-3 mt-0.5">
            <span class="text-xs text-gray-400 flex items-center gap-1">
              <Clock class="w-3 h-3" />
              {{ formatDate(doc.createdAt) }}
            </span>
            <span
              v-if="doc.projectId"
              class="text-xs text-gray-400 flex items-center gap-1"
            >
              <FolderKanban class="w-3 h-3" />
              {{ doc.projectId }}
            </span>
          </div>
        </div>

        <!-- State badge -->
        <span
          :class="stateColor(doc.state)"
          class="text-xs font-medium px-2.5 py-0.5 rounded-full flex-shrink-0"
        >
          {{ stateLabel(doc.state) }}
        </span>

        <!-- Arrow -->
        <Eye
          class="w-4 h-4 text-gray-300 dark:text-gray-700 group-hover:text-violet-400 transition-colors flex-shrink-0"
        />
      </div>
    </div>

    <!-- ── EMPTY STATE ────────────────────────────────────────────── -->
    <div
      v-else
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm flex flex-col items-center justify-center py-20 text-center"
    >
      <div
        class="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-4"
      >
        <FileText class="w-7 h-7 text-gray-300 dark:text-gray-700" />
      </div>
      <p class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
        {{ locale === "ar" ? "لا توجد مستندات" : "No documents found" }}
      </p>
      <p class="text-xs text-gray-400 dark:text-gray-600 mb-4">
        {{
          activeFilterCount > 0
            ? locale === "ar"
              ? "جرب تغيير معايير البحث"
              : "Try adjusting your filters"
            : locale === "ar"
              ? "ابدأ برفع مستند جديد"
              : "Start by uploading a document"
        }}
      </p>
      <button
        v-if="activeFilterCount > 0"
        class="text-sm text-violet-600 dark:text-violet-400 font-medium"
        @click="clearFilters"
      >
        {{ locale === "ar" ? "مسح الفلاتر" : "Clear filters" }}
      </button>
      <button
        v-else
        class="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-md shadow-violet-600/25 transition-all"
        @click="router.push('/upload')"
      >
        <Upload class="w-4 h-4" />
        {{ t("nav.upload") }}
      </button>
    </div>
  </div>
</template>
