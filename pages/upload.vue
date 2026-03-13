<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
  Building2,
  ChevronDown,
  File,
  Loader2,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";
import { useUiStore } from "~/stores/ui";
import type { Project, Department } from "~/types/api";

const { locale } = useI18n();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const uiStore = useUiStore();
const router = useRouter();

// ─── Data ──────────────────────────────────────────────────────────────────
const projects = ref<Project[]>([]);
const departments = ref<Department[]>([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const headers = { Authorization: `Bearer ${authStore.token}` };
    const [projData, deptData] = await Promise.all([
      $fetch<{ results: Project[] }>("/api/projects/", { headers }),
      $fetch<{ results: Department[] }>("/api/departments/", { headers }),
    ]);
    projects.value = projData.results;
    departments.value = deptData.results;
  } catch (err) {
    console.error("upload page fetch failed:", err);
  } finally {
    loading.value = false;
  }
});

// ─── Form state ────────────────────────────────────────────────────────────
const selectedFile = ref<File | null>(null);
const projectId = ref("");
const departmentId = ref("");
const titleOverride = ref("");
const isDragging = ref(false);
const uploading = ref(false);
const uploadDone = ref(false);
const uploadError = ref("");

// ─── File validation ───────────────────────────────────────────────────────
const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
];
const MAX_SIZE_MB = 50;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

const fileError = computed(() => {
  if (!selectedFile.value) return "";
  if (!ALLOWED_TYPES.includes(selectedFile.value.type)) {
    return locale.value === "ar"
      ? "نوع الملف غير مدعوم. يُسمح بـ PDF, DOCX, XLSX, TXT فقط"
      : "File type not supported. Only PDF, DOCX, XLSX, TXT allowed";
  }
  if (selectedFile.value.size > MAX_SIZE_BYTES) {
    return locale.value === "ar"
      ? `حجم الملف يتجاوز ${MAX_SIZE_MB}MB`
      : `File size exceeds ${MAX_SIZE_MB}MB`;
  }
  return "";
});

const isFormValid = computed(
  () =>
    selectedFile.value !== null &&
    fileError.value === "" &&
    projectId.value !== "" &&
    departmentId.value !== "",
);

// ─── Filtered departments by selected project ──────────────────────────────
const filteredDepartments = computed(() => {
  if (!projectId.value) return departments.value;
  return departments.value.filter(
    (d) => d.companyId === companyStore.currentCompany?.id,
  );
});

// ─── File helpers ───────────────────────────────────────────────────────────
function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileIcon(type: string) {
  if (type === "application/pdf") return "📄";
  if (type.includes("word")) return "📝";
  if (type.includes("sheet")) return "📊";
  return "📃";
}

function fileTypeLabel(type: string) {
  if (type === "application/pdf") return "PDF";
  if (type.includes("word")) return "DOCX";
  if (type.includes("sheet")) return "XLSX";
  if (type === "text/plain") return "TXT";
  return "FILE";
}

// ─── Drag and drop ─────────────────────────────────────────────────────────
function onDragOver(e: DragEvent) {
  e.preventDefault();
  isDragging.value = true;
}

function onDragLeave() {
  isDragging.value = false;
}

function onDrop(e: DragEvent) {
  e.preventDefault();
  isDragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file) selectFile(file);
}

function onFileInput(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) selectFile(file);
}

function selectFile(file: File) {
  selectedFile.value = file;
  uploadDone.value = false;
  uploadError.value = "";
  // Auto-fill title from filename if empty
  if (!titleOverride.value) {
    titleOverride.value = file.name.replace(/\.[^.]+$/, "");
  }
}

function removeFile() {
  selectedFile.value = null;
  titleOverride.value = "";
  uploadDone.value = false;
  uploadError.value = "";
}

// ─── Submit ────────────────────────────────────────────────────────────────
async function handleUpload() {
  if (!isFormValid.value) return;

  uploading.value = true;
  uploadError.value = "";

  try {
    // In real implementation this would be a multipart FormData POST.
    // MSW mock just returns success.
    await $fetch("/api/documents/", {
      method: "POST",
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: {
        title: titleOverride.value || selectedFile.value!.name,
        projectId: projectId.value,
        departmentId: departmentId.value,
        companyId: companyStore.currentCompany?.id,
      },
    });

    uploadDone.value = true;
    uiStore.toastSuccess(
      locale.value === "ar"
        ? "تم رفع الملف بنجاح"
        : "File uploaded successfully",
    );

    // Redirect to documents after short delay
    setTimeout(() => router.push("/documents"), 1500);
  } catch (err: any) {
    uploadError.value =
      locale.value === "ar"
        ? "فشل رفع الملف. حاول مرة أخرى."
        : "Upload failed. Please try again.";
  } finally {
    uploading.value = false;
  }
}

// ─── Select helpers ─────────────────────────────────────────────────────────
function projectLabel(p: Project) {
  return locale.value === "ar" ? p.name : p.nameEn;
}

function departmentLabel(d: Department) {
  return locale.value === "ar" ? d.name : d.nameEn;
}
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <!-- ── HEADER ─────────────────────────────────────────────────── -->
    <div class="mb-8">
      <h1 class="text-xl font-bold text-gray-900 dark:text-white">
        {{ locale === "ar" ? "رفع مستند" : "Upload Document" }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
        {{
          locale === "ar"
            ? "ارفع ملف PDF أو DOCX أو XLSX أو TXT"
            : "Upload a PDF, DOCX, XLSX, or TXT file"
        }}
      </p>
    </div>

    <!-- ── SUCCESS STATE ──────────────────────────────────────────── -->
    <Transition name="fade">
      <div
        v-if="uploadDone"
        class="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-8 flex flex-col items-center text-center mb-6"
      >
        <div
          class="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mb-4"
        >
          <CheckCircle2
            class="w-7 h-7 text-emerald-600 dark:text-emerald-400"
          />
        </div>
        <p
          class="text-base font-semibold text-emerald-800 dark:text-emerald-300"
        >
          {{ locale === "ar" ? "تم الرفع بنجاح" : "Upload Successful" }}
        </p>
        <p class="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
          {{ locale === "ar" ? "جاري التوجيه..." : "Redirecting..." }}
        </p>
      </div>
    </Transition>

    <div v-if="!uploadDone" class="space-y-4">
      <!-- ── DROP ZONE ────────────────────────────────────────────── -->
      <div
        :class="[
          isDragging
            ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
            : selectedFile
              ? fileError
                ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                : 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/10'
              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-violet-300 dark:hover:border-violet-700',
        ]"
        class="relative rounded-2xl border-2 border-dashed transition-all duration-200"
        @dragover="onDragOver"
        @dragleave="onDragLeave"
        @drop="onDrop"
      >
        <!-- No file selected -->
        <div
          v-if="!selectedFile"
          class="flex flex-col items-center justify-center py-14 px-6 text-center"
        >
          <div
            class="w-14 h-14 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center mb-4"
          >
            <Upload class="w-7 h-7 text-violet-500" />
          </div>
          <p
            class="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1"
          >
            {{
              locale === "ar"
                ? "اسحب وأفلت الملف هنا"
                : "Drag and drop your file here"
            }}
          </p>
          <p class="text-xs text-gray-400 mb-4">
            {{ locale === "ar" ? "أو" : "or" }}
          </p>

          <!-- Hidden file input triggered by button -->
          <label
            class="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-md shadow-violet-600/25 cursor-pointer transition-all"
          >
            <FileText class="w-4 h-4" />
            {{ locale === "ar" ? "اختر ملف" : "Choose File" }}
            <!--
              We hide the native input and trigger it via the label.
              This is the standard pattern — the label's "for" doesn't
              work here because the input is inside the label itself,
              which makes the entire label clickable.
            -->
            <input
              type="file"
              class="hidden"
              accept=".pdf,.docx,.xlsx,.txt"
              @change="onFileInput"
            />
          </label>

          <p class="text-xs text-gray-400 mt-4">
            PDF, DOCX, XLSX, TXT · max {{ MAX_SIZE_MB }}MB
          </p>
        </div>

        <!-- File selected -->
        <div v-else class="p-5">
          <div class="flex items-start gap-4">
            <!-- File type icon -->
            <div
              :class="
                fileError
                  ? 'bg-red-50 dark:bg-red-900/20'
                  : 'bg-violet-50 dark:bg-violet-900/20'
              "
              class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-xl"
            >
              {{ fileIcon(selectedFile.type) }}
            </div>

            <!-- File info -->
            <div class="flex-1 min-w-0">
              <p
                class="text-sm font-semibold text-gray-900 dark:text-white truncate"
              >
                {{ selectedFile.name }}
              </p>
              <div class="flex items-center gap-2 mt-1">
                <span class="text-xs font-mono text-gray-400">
                  {{ fileTypeLabel(selectedFile.type) }}
                </span>
                <span class="text-xs text-gray-400">·</span>
                <span class="text-xs text-gray-400">
                  {{ formatBytes(selectedFile.size) }}
                </span>
              </div>

              <!-- File error -->
              <div
                v-if="fileError"
                class="flex items-center gap-1.5 mt-2 text-xs text-red-500"
              >
                <AlertCircle class="w-3.5 h-3.5 shrink-0" />
                {{ fileError }}
              </div>

              <!-- File valid -->
              <div
                v-else
                class="flex items-center gap-1.5 mt-2 text-xs text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle2 class="w-3.5 h-3.5" />
                {{ locale === "ar" ? "الملف صالح" : "File is valid" }}
              </div>
            </div>

            <!-- Remove button -->
            <button
              class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
              @click="removeFile"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <!-- ── FORM FIELDS ───────────────────────────────────────────── -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-5 space-y-4"
      >
        <!-- Title override -->
        <div>
          <label
            class="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5"
          >
            {{ locale === "ar" ? "عنوان المستند" : "Document Title" }}
            <span class="text-gray-400 font-normal ms-1">
              ({{ locale === "ar" ? "اختياري" : "optional" }})
            </span>
          </label>
          <input
            v-model="titleOverride"
            type="text"
            :placeholder="
              locale === 'ar'
                ? 'يُملأ تلقائياً من اسم الملف'
                : 'Auto-filled from filename'
            "
            class="w-full px-3 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-colors"
          />
        </div>

        <!-- Project select -->
        <div class="relative">
          <select
            v-model="projectId"
            class="w-full px-3 py-2.5 text-sm rounded-xl appearance-none bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-colors pe-9"
          >
            <option value="" disabled>
              {{ locale === "ar" ? "اختر مشروع..." : "Select a project..." }}
            </option>
            <option v-for="p in projects" :key="p.id" :value="p.id">
              {{ projectLabel(p) }}
            </option>
          </select>
          <ChevronDown
            class="absolute top-1/2 end-3 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          />
        </div>

        <!-- Department select -->
        <div class="relative">
          <select
            v-model="departmentId"
            class="w-full px-3 py-2.5 text-sm rounded-xl appearance-none bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-colors pe-9"
          >
            <option value="" disabled>
              {{ locale === "ar" ? "اختر قسم..." : "Select a department..." }}
            </option>
            <option v-for="d in filteredDepartments" :key="d.id" :value="d.id">
              {{ departmentLabel(d) }}
            </option>
          </select>
          <ChevronDown
            class="absolute top-1/2 inset-e-3 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          />
        </div>

        <!-- ── UPLOAD ERROR ──────────────────────────────────────────── -->
        <Transition name="fade">
          <div
            v-if="uploadError"
            class="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-600 dark:text-red-400 text-sm"
          >
            <AlertCircle class="w-4 h-4 shrink-0" />
            {{ uploadError }}
          </div>
        </Transition>

        <!-- ── SUBMIT ────────────────────────────────────────────────── -->
        <div class="flex items-center gap-3 pt-1">
          <button
            :disabled="!isFormValid || uploading"
            class="flex-1 flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-600/25 hover:shadow-lg hover:shadow-violet-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            @click="handleUpload"
          >
            <Loader2 v-if="uploading" class="w-4 h-4 animate-spin" />
            <Upload v-else class="w-4 h-4" />
            {{
              uploading
                ? locale === "ar"
                  ? "جاري الرفع..."
                  : "Uploading..."
                : locale === "ar"
                  ? "رفع المستند"
                  : "Upload Document"
            }}
          </button>

          <button
            class="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            @click="router.push('/documents')"
          >
            {{ locale === "ar" ? "إلغاء" : "Cancel" }}
          </button>
        </div>
      </div>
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
