<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import {
  Cpu,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Filter,
  X,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import type { IngestionJob } from "~/types/api";

const { locale } = useI18n();
const authStore = useAuthStore();
const router = useRouter();

// ─── Data ──────────────────────────────────────────────────────────────────
const jobs = ref<IngestionJob[]>([]);
const loading = ref(true);

async function fetchJobs() {
  try {
    const data = await $fetch<{ results: IngestionJob[] }>(
      "/api/ingestion/jobs/",
      {
        headers: { Authorization: `Bearer ${authStore.token}` },
      },
    );
    jobs.value = data.results;
  } catch (err) {
    console.error("ingestion fetch failed:", err);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchJobs();
  // Poll every 10s to simulate live updates for processing jobs
  pollInterval = setInterval(fetchJobs, 10_000);
});

// Always clear the interval when the page unmounts
// equivalent to the cleanup return in React's useEffect
let pollInterval: ReturnType<typeof setInterval>;
onUnmounted(() => clearInterval(pollInterval));

// ─── Retry ─────────────────────────────────────────────────────────────────
const retrying = ref<string | null>(null);

async function retryJob(jobId: string) {
  retrying.value = jobId;
  try {
    await $fetch(`/api/ingestion/jobs/${jobId}/retry/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    await fetchJobs();
  } catch (err) {
    console.error("retry failed:", err);
  } finally {
    retrying.value = null;
  }
}

// ─── Expand/collapse timeline ───────────────────────────────────────────────
const expanded = ref<Set<string>>(new Set());

function toggleExpand(jobId: string) {
  if (expanded.value.has(jobId)) {
    expanded.value.delete(jobId);
  } else {
    expanded.value.add(jobId);
  }
  // Trigger Vue reactivity on Set mutation
  expanded.value = new Set(expanded.value);
}

// ─── Filters ───────────────────────────────────────────────────────────────
const stateFilter = ref("all");
const showFilters = ref(false);

const stateOptions = [
  { value: "all", label: { ar: "الكل", en: "All" } },
  { value: "completed", label: { ar: "مكتمل", en: "Completed" } },
  { value: "processing", label: { ar: "قيد المعالجة", en: "Processing" } },
  { value: "failed", label: { ar: "فشل", en: "Failed" } },
  { value: "pending", label: { ar: "في الانتظار", en: "Pending" } },
];

const filtered = computed(() => {
  if (stateFilter.value === "all") return jobs.value;
  return jobs.value.filter((j) => j.state === stateFilter.value);
});

// ─── Stats ─────────────────────────────────────────────────────────────────
const stats = computed(() => ({
  total: jobs.value.length,
  completed: jobs.value.filter((j) => j.state === "completed").length,
  processing: jobs.value.filter((j) => j.state === "processing").length,
  failed: jobs.value.filter((j) => j.state === "failed").length,
}));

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
  }).format(d);
}

function jobStateIcon(state: string) {
  if (state === "completed") return CheckCircle2;
  if (state === "failed") return XCircle;
  if (state === "processing") return Loader2;
  return AlertCircle;
}

function jobStateColor(state: string) {
  if (state === "completed") return "text-emerald-500";
  if (state === "failed") return "text-red-500";
  if (state === "processing") return "text-violet-500";
  return "text-gray-400";
}

function jobStateBg(state: string) {
  if (state === "completed") return "bg-emerald-50 dark:bg-emerald-900/20";
  if (state === "failed") return "bg-red-50 dark:bg-red-900/20";
  if (state === "processing") return "bg-violet-50 dark:bg-violet-900/20";
  return "bg-gray-50 dark:bg-gray-800";
}

function jobStateBadge(state: string) {
  if (state === "completed")
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
  if (state === "failed")
    return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  if (state === "processing")
    return "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400";
  return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
}

function jobStateLabel(state: string) {
  const labels: Record<string, Record<string, string>> = {
    completed: { ar: "مكتمل", en: "Completed" },
    processing: { ar: "قيد المعالجة", en: "Processing" },
    failed: { ar: "فشل", en: "Failed" },
    pending: { ar: "في الانتظار", en: "Pending" },
  };
  return labels[state]?.[locale.value] ?? state;
}

function timelineStepColor(status: string) {
  if (status === "completed") return "bg-emerald-500";
  if (status === "failed") return "bg-red-500";
  if (status === "running") return "bg-violet-500";
  return "bg-gray-300 dark:bg-gray-600";
}

function timelineStepIcon(status: string) {
  if (status === "completed") return CheckCircle2;
  if (status === "failed") return XCircle;
  if (status === "running") return Loader2;
  return AlertCircle;
}

function timelineStepIconColor(status: string) {
  if (status === "completed") return "text-emerald-500";
  if (status === "failed") return "text-red-500";
  if (status === "running") return "text-violet-500";
  return "text-gray-300 dark:text-gray-600";
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- ── HEADER ─────────────────────────────────────────────────── -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">
          {{ locale === "ar" ? "مهام المعالجة" : "Ingestion Jobs" }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {{ filtered.length }}
          {{ locale === "ar" ? "مهمة" : "jobs" }}
        </p>
      </div>

      <!-- Refresh button -->
      <button
        class="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-500 dark:text-gray-400 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        @click="fetchJobs"
      >
        <RefreshCw class="w-4 h-4" />
        <span class="hidden sm:block">
          {{ locale === "ar" ? "تحديث" : "Refresh" }}
        </span>
      </button>
    </div>

    <!-- ── STAT CHIPS ──────────────────────────────────────────────── -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      <div
        v-for="(val, key) in stats"
        :key="key"
        class="bg-white dark:bg-gray-900 rounded-xl px-4 py-3 border border-gray-200/60 dark:border-gray-800/60 shadow-sm"
      >
        <p class="text-2xl font-bold text-gray-900 dark:text-white">
          {{ val }}
        </p>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 capitalize">
          {{
            key === "total"
              ? locale === "ar"
                ? "الكل"
                : "Total"
              : jobStateLabel(key)
          }}
        </p>
      </div>
    </div>

    <!-- ── FILTER BAR ──────────────────────────────────────────────── -->
    <div
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm mb-4 overflow-hidden"
    >
      <div class="flex items-center gap-3 px-4 py-3">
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
          {{ locale === "ar" ? "تصفية" : "Filter" }}
        </button>

        <!-- Active filter badge -->
        <span
          v-if="stateFilter !== 'all'"
          :class="jobStateBadge(stateFilter)"
          class="text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1"
        >
          {{ jobStateLabel(stateFilter) }}
          <button @click="stateFilter = 'all'">
            <X class="w-3 h-3" />
          </button>
        </span>
      </div>

      <div
        v-if="showFilters"
        class="px-4 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex flex-wrap gap-2"
      >
        <button
          v-for="opt in stateOptions"
          :key="opt.value"
          :class="
            stateFilter === opt.value
              ? 'bg-violet-600 text-white'
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
          "
          class="px-3 py-1 rounded-lg text-xs font-medium transition-all"
          @click="stateFilter = opt.value"
        >
          {{ opt.label[locale as "ar" | "en"] }}
        </button>
      </div>
    </div>

    <!-- ── SKELETON ───────────────────────────────────────────────── -->
    <div v-if="loading" class="space-y-3">
      <div
        v-for="i in 5"
        :key="i"
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 p-5 animate-pulse"
      >
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800" />
          <div class="flex-1 space-y-2">
            <div class="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-1/3" />
            <div class="h-3 bg-gray-50 dark:bg-gray-800 rounded w-1/4" />
          </div>
          <div class="h-5 w-20 bg-gray-100 dark:bg-gray-800 rounded-full" />
        </div>
      </div>
    </div>

    <!-- ── JOB LIST ───────────────────────────────────────────────── -->
    <div v-else class="space-y-3">
      <!-- Empty state -->
      <div
        v-if="filtered.length === 0"
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm flex flex-col items-center justify-center py-16 text-center"
      >
        <Cpu class="w-10 h-10 text-gray-300 dark:text-gray-700 mb-3" />
        <p class="text-sm text-gray-400">
          {{ locale === "ar" ? "لا توجد مهام" : "No jobs found" }}
        </p>
      </div>

      <!-- Job card -->
      <div
        v-for="job in filtered"
        :key="job.id"
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
      >
        <!-- Job header -->
        <div class="flex items-center gap-4 p-5">
          <!-- State icon -->
          <div
            :class="jobStateBg(job.state)"
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          >
            <component
              :is="jobStateIcon(job.state)"
              :class="[
                jobStateColor(job.state),
                job.state === 'processing' ? 'animate-spin' : '',
              ]"
              class="w-5 h-5"
            />
          </div>

          <!-- Job info -->
          <div class="flex-1 min-w-0">
            <p
              class="text-sm font-semibold text-gray-900 dark:text-white truncate cursor-pointer hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
              @click="router.push(`/documents/${job.documentId}`)"
            >
              {{ job.documentTitle ?? job.documentId }}
            </p>
            <div class="flex items-center gap-3 mt-0.5">
              <span class="text-xs text-gray-400 flex items-center gap-1">
                <Clock class="w-3 h-3" />
                {{ formatDate(job.createdAt) }}
              </span>
              <span
                v-if="job.retryCount > 0"
                class="text-xs text-amber-500 flex items-center gap-1"
              >
                <RotateCcw class="w-3 h-3" />
                {{ job.retryCount }}x
              </span>
            </div>
          </div>

          <!-- Right side: badge + progress + actions -->
          <div class="flex items-center gap-3 flex-shrink-0">
            <!-- Progress for processing jobs -->
            <div v-if="job.state === 'processing'" class="w-20 hidden sm:block">
              <div
                class="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden"
              >
                <div
                  class="h-full bg-violet-500 rounded-full transition-all duration-500"
                  :style="{ width: `${job.progress ?? 0}%` }"
                />
              </div>
              <p class="text-xs text-gray-400 mt-0.5 text-center">
                {{ job.progress ?? 0 }}%
              </p>
            </div>

            <!-- State badge -->
            <span
              :class="jobStateBadge(job.state)"
              class="text-xs font-semibold px-2.5 py-0.5 rounded-full"
            >
              {{ jobStateLabel(job.state) }}
            </span>

            <!-- Retry button — only for failed jobs -->
            <button
              v-if="job.state === 'failed'"
              :disabled="retrying === job.id"
              class="w-8 h-8 rounded-lg flex items-center justify-center text-amber-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 disabled:opacity-50 transition-all"
              :title="locale === 'ar' ? 'إعادة المحاولة' : 'Retry'"
              @click="retryJob(job.id)"
            >
              <Loader2
                v-if="retrying === job.id"
                class="w-4 h-4 animate-spin"
              />
              <RotateCcw v-else class="w-4 h-4" />
            </button>

            <!-- Expand timeline toggle -->
            <button
              v-if="job.timeline && job.timeline.length > 0"
              class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
              @click="toggleExpand(job.id)"
            >
              <ChevronUp v-if="expanded.has(job.id)" class="w-4 h-4" />
              <ChevronDown v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Error message -->
        <div
          v-if="job.lastError && job.state === 'failed'"
          class="mx-5 mb-4 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-xs text-red-600 dark:text-red-400 font-mono"
          dir="ltr"
        >
          {{ job.lastError }}
        </div>

        <!-- Timeline — only shown when expanded -->
        <div
          v-if="expanded.has(job.id) && job.timeline && job.timeline.length > 0"
          class="border-t border-gray-100 dark:border-gray-800 px-5 py-4"
        >
          <p
            class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wide"
          >
            {{ locale === "ar" ? "مراحل المعالجة" : "Pipeline Steps" }}
          </p>

          <div class="space-y-3">
            <div
              v-for="(step, i) in job.timeline"
              :key="i"
              class="flex items-start gap-3"
            >
              <!-- Step connector -->
              <div class="flex flex-col items-center flex-shrink-0">
                <div
                  :class="timelineStepColor(step.status)"
                  class="w-2 h-2 rounded-full mt-1"
                />
                <div
                  v-if="i < job.timeline.length - 1"
                  class="w-px flex-1 bg-gray-200 dark:bg-gray-700 mt-1 min-h-[1rem]"
                />
              </div>

              <!-- Step content -->
              <div class="flex-1 min-w-0 pb-2">
                <div class="flex items-center gap-2">
                  <p
                    class="text-xs font-semibold text-gray-700 dark:text-gray-300 capitalize"
                  >
                    {{ step.step?.replace(/_/g, " ") }}
                  </p>
                  <component
                    :is="timelineStepIcon(step.status)"
                    :class="[
                      timelineStepIconColor(step.status),
                      step.status === 'running' ? 'animate-spin' : '',
                    ]"
                    class="w-3.5 h-3.5"
                  />
                </div>
                <p
                  v-if="step.message"
                  class="text-xs text-gray-400 mt-0.5"
                  :class="
                    step.status === 'failed' ? 'text-red-400 font-mono' : ''
                  "
                >
                  {{ step.message }}
                </p>
                <p
                  v-if="step.timestamp"
                  class="text-xs text-gray-300 dark:text-gray-600 mt-0.5"
                  dir="ltr"
                >
                  {{ formatDate(step.timestamp) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
