<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  FileText,
  FolderKanban,
  Building2,
  Cpu,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Upload,
  ArrowUpRight,
  RefreshCw,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";
import type { Document, IngestionJob, Project } from "~/types/api";

const { t, locale } = useI18n();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const router = useRouter();

// ─── Data ──────────────────────────────────────────────────────────────────
const documents = ref<Document[]>([]);
const ingestionJobs = ref<IngestionJob[]>([]);
const projects = ref<Project[]>([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const token = authStore.token;
    const headers = { Authorization: `Bearer ${token}` };

    const [docsData, jobsData, projectsData] = await Promise.all([
      $fetch<{ results: Document[] }>("/api/documents/", { headers }),
      $fetch<{ results: IngestionJob[] }>("/api/ingestion/jobs/", { headers }),
      $fetch<{ results: Project[] }>("/api/projects/", { headers }),
    ]);

    console.log("docs:", docsData.results?.length);
    console.log("jobs:", jobsData.results?.length);
    console.log("projects:", projectsData.results?.length);

    documents.value = docsData.results;
    ingestionJobs.value = jobsData.results;
    projects.value = projectsData.results;
  } catch (err) {
    console.error("dashboard fetch failed:", err);
  } finally {
    loading.value = false;
  }
});

// ─── Computed stats ────────────────────────────────────────────────────────
const stats = computed(() => [
  {
    key: "documents",
    label: t("nav.documents"),
    value: documents.value.length,
    icon: FileText,
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-50 dark:bg-violet-900/20",
    route: "/documents",
  },
  {
    key: "projects",
    label: t("nav.projects"),
    value: projects.value.length,
    icon: FolderKanban,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    route: "/projects",
  },
  {
    key: "ingestion",
    label: t("nav.ingestion"),
    value: ingestionJobs.value.length,
    icon: Cpu,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    route: "/ingestion",
  },
  {
    key: "processing",
    label: t("dashboard.processing"),
    value: ingestionJobs.value.filter((j) => j.state === "processing").length,
    icon: TrendingUp,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    route: "/ingestion",
  },
]);

// ─── Recent documents (last 5) ─────────────────────────────────────────────
const recentDocuments = computed(() =>
  [...documents.value]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5),
);

// ─── Recent jobs (last 5) ──────────────────────────────────────────────────
const recentJobs = computed(() =>
  [...ingestionJobs.value]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5),
);

// ─── Helpers ───────────────────────────────────────────────────────────────
const company = computed(() => companyStore.currentCompany);
const userName = computed(() => {
  if (!authStore.user) return "";
  return locale.value === "ar" ? authStore.user.name : authStore.user.nameEn;
});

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

function docStateColor(state: string) {
  if (state === "active")
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
  if (state === "archived")
    return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
  return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
}
</script>

<template>
  <div class="max-w-6xl mx-auto">
    <!-- ── HEADER ───────────────────────────────────────────────────── -->
    <div class="flex items-start justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          {{ t("dashboard.greeting", { name: userName }) }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {{ locale === "ar" ? company?.name : company?.nameEn }} ·
          {{ formatDate(new Date().toISOString()) }}
        </p>
      </div>

      <!-- Quick upload -->
      <button
        class="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-md shadow-violet-600/25 hover:shadow-lg hover:shadow-violet-600/30 transition-all duration-200"
        @click="router.push('/upload')"
      >
        <Upload class="w-4 h-4" />
        <span class="hidden sm:block">{{ t("nav.upload") }}</span>
      </button>
    </div>

    <!-- ── SKELETON ──────────────────────────────────────────────────── -->
    <div v-if="loading">
      <!-- Stat cards skeleton -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div
          v-for="i in 4"
          :key="i"
          class="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200/60 dark:border-gray-800/60 animate-pulse"
        >
          <div class="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 mb-4" />
          <div class="h-7 w-12 bg-gray-100 dark:bg-gray-800 rounded-lg mb-2" />
          <div class="h-3 w-20 bg-gray-50 dark:bg-gray-800 rounded" />
        </div>
      </div>

      <!-- Content skeleton -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          v-for="i in 2"
          :key="i"
          class="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200/60 dark:border-gray-800/60 animate-pulse h-72"
        />
      </div>
    </div>

    <!-- ── CONTENT ───────────────────────────────────────────────────── -->
    <div v-else>
      <!-- temp debug -->
      <p class="text-xs text-gray-400 mb-4">
        docs: {{ documents.length }} | jobs: {{ ingestionJobs.length }} |
        projects: {{ projects.length }}
      </p>
      <!-- Stat cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <button
          v-for="stat in stats"
          :key="stat.key"
          class="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200/60 dark:border-gray-800/60 shadow-sm hover:shadow-md hover:border-violet-200 dark:hover:border-violet-800 transition-all duration-200 text-start group"
          @click="router.push(stat.route)"
        >
          <div
            :class="[stat.bg, stat.color]"
            class="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
          >
            <component :is="stat.icon" class="w-5 h-5" />
          </div>
          <p class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ stat.value }}
          </p>
          <p
            class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1"
          >
            {{ stat.label }}
            <ArrowUpRight
              class="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </p>
        </button>
      </div>

      <!-- Two column grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Recent documents -->
        <div
          class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
        >
          <!-- Card header -->
          <div
            class="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800"
          >
            <div class="flex items-center gap-2">
              <FileText class="w-4 h-4 text-violet-500" />
              <h2 class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ t("dashboard.recentDocuments") }}
              </h2>
            </div>
            <NuxtLink
              to="/documents"
              class="text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 font-medium flex items-center gap-1"
            >
              {{ t("dashboard.viewAll") }}
              <ArrowUpRight class="w-3 h-3" />
            </NuxtLink>
          </div>

          <!-- Document list -->
          <div class="divide-y divide-gray-50 dark:divide-gray-800/60">
            <div
              v-for="doc in recentDocuments"
              :key="doc.id"
              class="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors cursor-pointer group"
              @click="router.push(`/documents/${doc.id}`)"
            >
              <!-- File icon -->
              <div
                class="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center flex-shrink-0"
              >
                <FileText class="w-4 h-4 text-violet-500" />
              </div>

              <!-- File info -->
              <div class="min-w-0 flex-1">
                <p
                  class="text-sm font-medium text-gray-900 dark:text-white truncate"
                >
                  {{ locale === "ar" ? (doc.titleAr ?? doc.title) : doc.title }}
                </p>
                <p class="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                  <Clock class="w-3 h-3" />
                  {{ formatDate(doc.createdAt) }}
                </p>
              </div>

              <!-- State badge -->
              <span
                :class="docStateColor(doc.state)"
                class="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
              >
                {{ doc.state }}
              </span>
            </div>

            <!-- Empty state -->
            <div
              v-if="recentDocuments.length === 0"
              class="flex flex-col items-center justify-center py-12 text-center"
            >
              <FileText class="w-8 h-8 text-gray-300 dark:text-gray-700 mb-3" />
              <p class="text-sm text-gray-400">
                {{ t("dashboard.noDocuments") }}
              </p>
            </div>
          </div>
        </div>

        <!-- Recent ingestion jobs -->
        <div
          class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
        >
          <!-- Card header -->
          <div
            class="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800"
          >
            <div class="flex items-center gap-2">
              <Cpu class="w-4 h-4 text-emerald-500" />
              <h2 class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ t("dashboard.recentJobs") }}
              </h2>
            </div>
            <NuxtLink
              to="/ingestion"
              class="text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 font-medium flex items-center gap-1"
            >
              {{ t("dashboard.viewAll") }}
              <ArrowUpRight class="w-3 h-3" />
            </NuxtLink>
          </div>

          <!-- Job list -->
          <div class="divide-y divide-gray-50 dark:divide-gray-800/60">
            <div
              v-for="job in recentJobs"
              :key="job.id"
              class="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors cursor-pointer"
              @click="router.push(`/ingestion/${job.id}`)"
            >
              <!-- State icon -->
              <div
                :class="jobStateBg(job.state)"
                class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              >
                <component
                  :is="jobStateIcon(job.state)"
                  :class="[
                    jobStateColor(job.state),
                    job.state === 'processing' ? 'animate-spin' : '',
                  ]"
                  class="w-4 h-4"
                />
              </div>

              <!-- Job info -->
              <div class="min-w-0 flex-1">
                <p
                  class="text-sm font-medium text-gray-900 dark:text-white truncate"
                >
                  {{ job.documentTitle ?? job.documentId }}
                </p>
                <p class="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                  <Clock class="w-3 h-3" />
                  {{ formatDate(job.createdAt) }}
                </p>
              </div>

              <!-- Progress for processing jobs -->
              <div v-if="job.state === 'processing'" class="flex-shrink-0 w-16">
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

              <!-- State badge for non-processing -->
              <span
                v-else
                :class="
                  job.state === 'completed'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                    : job.state === 'failed'
                      ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                      : 'bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                "
                class="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
              >
                {{ job.state }}
              </span>
            </div>

            <!-- Empty state -->
            <div
              v-if="recentJobs.length === 0"
              class="flex flex-col items-center justify-center py-12 text-center"
            >
              <RefreshCw
                class="w-8 h-8 text-gray-300 dark:text-gray-700 mb-3"
              />
              <p class="text-sm text-gray-400">{{ t("dashboard.noJobs") }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
