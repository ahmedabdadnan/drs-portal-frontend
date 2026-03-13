<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  FileText,
  ArrowLeft,
  ArrowRight,
  Clock,
  User,
  FolderKanban,
  Building2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Download,
  History,
  Tag,
  Calendar,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import type { Document, DocumentVersion, IngestionJob } from "~/types/api";

const { locale } = useI18n();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

// ─── Data ──────────────────────────────────────────────────────────────────
const document = ref<Document | null>(null);
const versions = ref<DocumentVersion[]>([]);
const job = ref<IngestionJob | null>(null);
const loading = ref(true);
const notFound = ref(false);

const docId = route.params.id as string;

onMounted(async () => {
  try {
    const headers = { Authorization: `Bearer ${authStore.token}` };

    const [docData, versionsData, jobsData] = await Promise.all([
      $fetch<Document>(`/api/documents/${docId}/`, { headers }),
      $fetch<{ results: DocumentVersion[] }>(
        `/api/documents/${docId}/versions/`,
        { headers },
      ),
      $fetch<{ results: IngestionJob[] }>("/api/ingestion/jobs/", { headers }),
    ]);

    document.value = docData;
    versions.value = versionsData.results;

    // Find the ingestion job linked to this document
    job.value = jobsData.results.find((j) => j.documentId === docId) ?? null;
  } catch (err: any) {
    if (err?.status === 404) notFound.value = true;
    else console.error("document fetch failed:", err);
  } finally {
    loading.value = false;
  }
});

// ─── Helpers ───────────────────────────────────────────────────────────────
const docTitle = computed(() => {
  if (!document.value) return "";
  return locale.value === "ar" && document.value.titleAr
    ? document.value.titleAr
    : document.value.title;
});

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

function stateColor(state: string) {
  if (state === "active")
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
  if (state === "archived")
    return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
  return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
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

function timelineStepColor(status: string) {
  if (status === "completed") return "bg-emerald-500";
  if (status === "failed") return "bg-red-500";
  if (status === "running") return "bg-violet-500";
  return "bg-gray-300 dark:bg-gray-700";
}

function timelineStepIcon(status: string) {
  if (status === "completed") return CheckCircle2;
  if (status === "failed") return XCircle;
  if (status === "running") return Loader2;
  return AlertCircle;
}

// Back arrow direction based on locale
const BackArrow = computed(() =>
  locale.value === "ar" ? ArrowRight : ArrowLeft,
);
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- ── BACK BUTTON ────────────────────────────────────────────── -->
    <button
      class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors mb-8"
      @click="router.push('/documents')"
    >
      <component :is="BackArrow" class="w-4 h-4" />
      {{ locale === "ar" ? "العودة للمستندات" : "Back to Documents" }}
    </button>

    <!-- ── SKELETON ───────────────────────────────────────────────── -->
    <div v-if="loading" class="space-y-4">
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 p-6 animate-pulse"
      >
        <div class="h-6 bg-gray-100 dark:bg-gray-800 rounded w-1/3 mb-3" />
        <div class="h-4 bg-gray-50 dark:bg-gray-800 rounded w-1/4" />
      </div>
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 p-6 animate-pulse h-48"
      />
    </div>

    <!-- ── NOT FOUND ──────────────────────────────────────────────── -->
    <div
      v-else-if="notFound"
      class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm flex flex-col items-center justify-center py-20 text-center"
    >
      <FileText class="w-10 h-10 text-gray-300 dark:text-gray-700 mb-3" />
      <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
        {{ locale === "ar" ? "المستند غير موجود" : "Document not found" }}
      </p>
    </div>

    <!-- ── CONTENT ────────────────────────────────────────────────── -->
    <div v-else-if="document" class="space-y-4">
      <!-- Document header card -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-6"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-4 min-w-0">
            <div
              class="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center flex-shrink-0"
            >
              <FileText class="w-6 h-6 text-violet-500" />
            </div>
            <div class="min-w-0">
              <h1
                class="text-lg font-bold text-gray-900 dark:text-white truncate"
              >
                {{ docTitle }}
              </h1>
              <p
                v-if="document.titleAr && locale === 'en'"
                class="text-sm text-gray-400 mt-0.5"
                dir="rtl"
              >
                {{ document.titleAr }}
              </p>
            </div>
          </div>

          <span
            :class="stateColor(document.state)"
            class="text-xs font-semibold px-3 py-1 rounded-full flex-shrink-0"
          >
            {{ document.state }}
          </span>
        </div>

        <!-- Meta grid -->
        <div
          class="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100 dark:border-gray-800"
        >
          <div>
            <p class="text-xs text-gray-400 mb-1 flex items-center gap-1">
              <Calendar class="w-3 h-3" />
              {{ locale === "ar" ? "تاريخ الرفع" : "Uploaded" }}
            </p>
            <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
              {{ formatDate(document.createdAt) }}
            </p>
          </div>

          <div v-if="document.projectId">
            <p class="text-xs text-gray-400 mb-1 flex items-center gap-1">
              <FolderKanban class="w-3 h-3" />
              {{ locale === "ar" ? "المشروع" : "Project" }}
            </p>
            <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
              {{ document.projectId }}
            </p>
          </div>

          <div v-if="document.companyId">
            <p class="text-xs text-gray-400 mb-1 flex items-center gap-1">
              <Building2 class="w-3 h-3" />
              {{ locale === "ar" ? "الشركة" : "Company" }}
            </p>
            <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
              {{ document.companyId }}
            </p>
          </div>
        </div>
      </div>

      <!-- Two column: ingestion + versions -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Ingestion job status -->
        <div
          class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
        >
          <div
            class="flex items-center gap-2 px-5 py-4 border-b border-gray-100 dark:border-gray-800"
          >
            <Loader2 class="w-4 h-4 text-violet-500" />
            <h2 class="text-sm font-semibold text-gray-900 dark:text-white">
              {{ locale === "ar" ? "حالة الاستيعاب" : "Ingestion Status" }}
            </h2>
          </div>

          <!-- No job -->
          <div
            v-if="!job"
            class="flex flex-col items-center justify-center py-10 text-center px-5"
          >
            <AlertCircle
              class="w-8 h-8 text-gray-300 dark:text-gray-700 mb-2"
            />
            <p class="text-sm text-gray-400">
              {{
                locale === "ar"
                  ? "لا توجد مهمة استيعاب"
                  : "No ingestion job found"
              }}
            </p>
          </div>

          <!-- Job found -->
          <div v-else class="p-5">
            <!-- State + progress -->
            <div class="flex items-center gap-3 mb-5">
              <div
                :class="
                  job.state === 'completed'
                    ? 'bg-emerald-50 dark:bg-emerald-900/20'
                    : job.state === 'failed'
                      ? 'bg-red-50 dark:bg-red-900/20'
                      : 'bg-violet-50 dark:bg-violet-900/20'
                "
                class="w-10 h-10 rounded-xl flex items-center justify-center"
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
              <div class="flex-1 min-w-0">
                <p
                  class="text-sm font-semibold text-gray-900 dark:text-white capitalize"
                >
                  {{ job.state }}
                </p>
                <p class="text-xs text-gray-400">
                  {{ formatDate(job.createdAt) }}
                </p>
              </div>
              <span class="text-sm font-bold text-gray-700 dark:text-gray-200">
                {{ job.progress ?? 0 }}%
              </span>
            </div>

            <!-- Progress bar -->
            <div
              class="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mb-5"
            >
              <div
                :class="job.state === 'failed' ? 'bg-red-500' : 'bg-violet-500'"
                class="h-full rounded-full transition-all duration-500"
                :style="{ width: `${job.progress ?? 0}%` }"
              />
            </div>

            <!-- Timeline steps -->
            <div
              v-if="job.timeline && job.timeline.length > 0"
              class="space-y-3"
            >
              <div
                v-for="(step, i) in job.timeline"
                :key="i"
                class="flex items-start gap-3"
              >
                <!-- Step dot -->
                <div class="flex flex-col items-center flex-shrink-0 mt-0.5">
                  <div
                    :class="timelineStepColor(step.status)"
                    class="w-2 h-2 rounded-full"
                  />
                  <div
                    v-if="i < job.timeline.length - 1"
                    class="w-px h-5 bg-gray-200 dark:bg-gray-700 mt-1"
                  />
                </div>

                <!-- Step info -->
                <div class="flex-1 min-w-0 pb-1">
                  <p
                    class="text-xs font-medium text-gray-700 dark:text-gray-300 capitalize"
                  >
                    {{ step.step?.replace(/_/g, " ") }}
                  </p>
                  <p
                    v-if="step.message"
                    class="text-xs text-gray-400 mt-0.5 truncate"
                  >
                    {{ step.message }}
                  </p>
                </div>

                <!-- Step status icon -->
                <component
                  :is="timelineStepIcon(step.status)"
                  :class="
                    step.status === 'completed'
                      ? 'text-emerald-500'
                      : step.status === 'failed'
                        ? 'text-red-500'
                        : step.status === 'running'
                          ? 'text-violet-500 animate-spin'
                          : 'text-gray-300'
                  "
                  class="w-3.5 h-3.5 flex-shrink-0 mt-0.5"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Versions -->
        <div
          class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden"
        >
          <div
            class="flex items-center gap-2 px-5 py-4 border-b border-gray-100 dark:border-gray-800"
          >
            <History class="w-4 h-4 text-violet-500" />
            <h2 class="text-sm font-semibold text-gray-900 dark:text-white">
              {{ locale === "ar" ? "الإصدارات" : "Versions" }}
            </h2>
            <span class="ms-auto text-xs text-gray-400">
              {{ versions.length }}
            </span>
          </div>

          <div class="divide-y divide-gray-50 dark:divide-gray-800/60">
            <div
              v-for="version in versions"
              :key="version.id"
              class="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
            >
              <div
                class="w-7 h-7 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center flex-shrink-0"
              >
                <Tag class="w-3.5 h-3.5 text-gray-400" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
                  v{{ version.versionNumber }}
                </p>
                <p class="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                  <Clock class="w-3 h-3" />
                  {{ formatDate(version.createdAt) }}
                </p>
              </div>
              <button
                class="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-all"
              >
                <Download class="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              v-if="versions.length === 0"
              class="flex flex-col items-center justify-center py-10 text-center"
            >
              <History class="w-7 h-7 text-gray-300 dark:text-gray-700 mb-2" />
              <p class="text-sm text-gray-400">
                {{ locale === "ar" ? "لا توجد إصدارات" : "No versions yet" }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
