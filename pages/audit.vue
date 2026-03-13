<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  ClipboardList,
  Search,
  Filter,
  X,
  Clock,
  User,
  Building2,
  ChevronDown,
  ChevronUp,
  Shield,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import type { AuditLog } from "~/types/api";

const { locale } = useI18n();
const authStore = useAuthStore();

// ─── Data ──────────────────────────────────────────────────────────────────
const logs = ref<AuditLog[]>([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const data = await $fetch<{ results: AuditLog[] }>("/api/audit/logs/", {
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    logs.value = data.results;
  } catch (err) {
    console.error("audit fetch failed:", err);
  } finally {
    loading.value = false;
  }
});

// ─── Filters ───────────────────────────────────────────────────────────────
const search = ref("");
const actionFilter = ref("all");
const showFilters = ref(false);
const expanded = ref<Set<string>>(new Set());

/*
  computed() re-runs automatically whenever its dependencies change.
  Think of it as a derived value — like useMemo() in React.
  Vue tracks which refs are read inside the function and re-runs
  it only when those refs change. We don't need to declare deps
  explicitly like React's dependency array.
*/
const uniqueActions = computed(() => [
  "all",
  ...new Set(logs.value.map((l) => l.action)),
]);

const filtered = computed(() => {
  let list = logs.value;

  if (actionFilter.value !== "all") {
    list = list.filter((l) => l.action === actionFilter.value);
  }

  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase();
    list = list.filter(
      (l) =>
        l.actor?.toLowerCase().includes(q) ||
        l.action?.toLowerCase().includes(q) ||
        l.entityType?.toLowerCase().includes(q) ||
        l.entityId?.toLowerCase().includes(q),
    );
  }

  return list;
});

const activeFilterCount = computed(
  () => (actionFilter.value !== "all" ? 1 : 0) + (search.value.trim() ? 1 : 0),
);

function clearFilters() {
  search.value = "";
  actionFilter.value = "all";
}

// ─── Expand row ────────────────────────────────────────────────────────────
/*
  We use a Set to track which rows are expanded.
  Set is a JavaScript built-in — like a list but with no duplicates.
  The trick here: after mutating the Set we reassign it to a new Set()
  so Vue's reactivity system detects the change and re-renders.
  Vue can't detect in-place mutations on plain Set/Map objects.
*/
function toggleExpand(id: string) {
  if (expanded.value.has(id)) {
    expanded.value.delete(id);
  } else {
    expanded.value.add(id);
  }
  expanded.value = new Set(expanded.value);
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
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(d);
}

/*
  Action color coding — audit actions follow a pattern:
  CREATE/UPLOAD  → blue (constructive)
  UPDATE/EDIT    → amber (mutating)
  DELETE/ARCHIVE → red (destructive)
  LOGIN/LOGOUT   → gray (neutral auth events)
  APPROVE/VERIFY → emerald (positive outcome)
*/
function actionColor(action: string) {
  const a = action.toUpperCase();
  if (a.includes("CREATE") || a.includes("UPLOAD") || a.includes("ADD"))
    return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
  if (a.includes("UPDATE") || a.includes("EDIT") || a.includes("MODIFY"))
    return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
  if (a.includes("DELETE") || a.includes("ARCHIVE") || a.includes("REMOVE"))
    return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  if (a.includes("LOGIN") || a.includes("LOGOUT") || a.includes("AUTH"))
    return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
  if (a.includes("VERIFY") || a.includes("APPROVE") || a.includes("COMPLETE"))
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
  return "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400";
}

function entityTypeColor(entityType: string) {
  const e = entityType?.toUpperCase();
  if (e === "DOCUMENT") return "text-violet-500";
  if (e === "PROJECT") return "text-blue-500";
  if (e === "USER") return "text-emerald-500";
  if (e === "COMPANY") return "text-amber-500";
  return "text-gray-400";
}

// Format action string for display
// e.g. "DOCUMENT_CREATED" → "Document Created"
function formatAction(action: string) {
  return action
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}
</script>

<template>
  <div class="max-w-5xl mx-auto">
    <!-- ── HEADER ─────────────────────────────────────────────────── -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1
          class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2"
        >
          <Shield class="w-5 h-5 text-violet-500" />
          {{ locale === "ar" ? "سجل المراجعة" : "Audit Log" }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {{ filtered.length }}
          {{ locale === "ar" ? "حدث" : "events" }}
        </p>
      </div>
    </div>

    <!-- ── SEARCH + FILTER BAR ────────────────────────────────────── -->
    <div
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm mb-4 overflow-hidden"
    >
      <div class="flex items-center gap-3 px-4 py-3">
        <!-- Search input -->
        <div class="flex-1 flex items-center gap-2">
          <Search class="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            v-model="search"
            type="text"
            :placeholder="
              locale === 'ar' ? 'بحث في السجلات...' : 'Search logs...'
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
              : 'text-gray-500 dark:text-gray-400'
          "
          class="flex items-center gap-1.5 text-sm font-medium transition-colors"
          @click="showFilters = !showFilters"
        >
          <Filter class="w-4 h-4" />
          <span class="hidden sm:block">
            {{ locale === "ar" ? "تصفية" : "Filter" }}
          </span>
          <span
            v-if="activeFilterCount > 0"
            class="w-4 h-4 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center"
          >
            {{ activeFilterCount }}
          </span>
        </button>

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
        class="px-4 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30"
      >
        <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
          {{ locale === "ar" ? "نوع الحدث" : "Event Type" }}
        </p>
        <!--
          flex-wrap allows the buttons to wrap to a new line
          when there are too many to fit in one row.
          This is pure CSS flexbox — same as in any framework.
        -->
        <div class="flex flex-wrap gap-2">
          <button
            v-for="action in uniqueActions"
            :key="action"
            :class="
              actionFilter === action
                ? 'bg-violet-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
            "
            class="px-3 py-1 rounded-lg text-xs font-medium transition-all"
            @click="actionFilter = action"
          >
            {{
              action === "all"
                ? locale === "ar"
                  ? "الكل"
                  : "All"
                : formatAction(action)
            }}
          </button>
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
        class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 dark:border-gray-800 last:border-0 animate-pulse"
      >
        <div
          class="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex-shrink-0"
        />
        <div class="flex-1 space-y-2">
          <div class="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-2/5" />
          <div class="h-3 bg-gray-50 dark:bg-gray-800 rounded w-1/3" />
        </div>
        <div class="h-5 w-24 bg-gray-100 dark:bg-gray-800 rounded-full" />
      </div>
    </div>

    <!-- ── LOG LIST ───────────────────────────────────────────────── -->
    <div
      v-else-if="filtered.length > 0"
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
    >
      <div v-for="log in filtered" :key="log.id">
        <!-- Log row -->
        <div
          class="flex items-center gap-4 px-5 py-4 border-b border-gray-50 dark:border-gray-800/60 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors cursor-pointer"
          @click="toggleExpand(log.id)"
        >
          <!-- Entity type icon dot -->
          <div
            class="w-2 h-2 rounded-full flex-shrink-0 mt-0.5"
            :class="entityTypeColor(log.entityType).replace('text-', 'bg-')"
          />

          <!-- Main info -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <!-- Action badge -->
              <span
                :class="actionColor(log.action)"
                class="text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
              >
                {{ formatAction(log.action) }}
              </span>
              <!-- Entity type -->
              <span
                :class="entityTypeColor(log.entityType)"
                class="text-xs font-medium flex-shrink-0"
              >
                {{ log.entityType }}
              </span>
            </div>

            <!-- Actor + time -->
            <div class="flex items-center gap-3 mt-1 flex-wrap">
              <span
                class="text-xs text-gray-400 flex items-center gap-1"
                dir="ltr"
              >
                <User class="w-3 h-3" />
                {{ log.actor }}
              </span>
              <span class="text-xs text-gray-400 flex items-center gap-1">
                <Clock class="w-3 h-3" />
                {{ formatDate(log.timestamp) }}
              </span>
            </div>
          </div>

          <!-- Expand toggle -->
          <ChevronUp
            v-if="expanded.has(log.id)"
            class="w-4 h-4 text-gray-400 flex-shrink-0"
          />
          <ChevronDown v-else class="w-4 h-4 text-gray-400 flex-shrink-0" />
        </div>

        <!-- Expanded detail panel -->
        <!--
          v-if on a sibling div — this renders a separate row below
          the log row when expanded. It's not inside the row div,
          it's a sibling. The v-for loop renders both for each log.

          This is a common pattern: render a summary row + a detail
          row for the same item, controlled by the same state.
        -->
        <div
          v-if="expanded.has(log.id)"
          class="px-5 py-4 bg-gray-50/80 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800"
        >
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <p class="text-xs text-gray-400 mb-1">
                {{ locale === "ar" ? "معرف الكيان" : "Entity ID" }}
              </p>
              <p
                class="text-xs font-mono text-gray-700 dark:text-gray-300 break-all"
              >
                {{ log.entityId }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-400 mb-1">
                {{ locale === "ar" ? "معرف الارتباط" : "Correlation ID" }}
              </p>
              <p
                class="text-xs font-mono text-gray-700 dark:text-gray-300 break-all"
              >
                {{ log.correlationId }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-400 mb-1">
                {{ locale === "ar" ? "الشركة" : "Company" }}
              </p>
              <p class="text-xs font-mono text-gray-700 dark:text-gray-300">
                {{ log.companyId }}
              </p>
            </div>
          </div>
        </div>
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
        <ClipboardList class="w-7 h-7 text-gray-300 dark:text-gray-700" />
      </div>
      <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
        {{ locale === "ar" ? "لا توجد سجلات" : "No audit logs found" }}
      </p>
      <button
        v-if="activeFilterCount > 0"
        class="mt-3 text-sm text-violet-600 dark:text-violet-400 font-medium"
        @click="clearFilters"
      >
        {{ locale === "ar" ? "مسح الفلاتر" : "Clear filters" }}
      </button>
    </div>
  </div>
</template>
