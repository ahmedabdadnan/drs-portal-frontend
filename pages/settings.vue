<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import {
  Settings,
  Upload,
  Clock,
  Users,
  FileText,
  Cpu,
  Globe,
  CheckCircle2,
  AlertCircle,
  Save,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";
import type { CompanySettings } from "~/types/api";

const { locale } = useI18n();
const authStore = useAuthStore();
const companyStore = useCompanyStore();

// ─── Data ──────────────────────────────────────────────────────────────────
/*
  We initialize settings with default values immediately.
  This avoids null checks everywhere in the template.
  When the API responds, we overwrite these defaults with real data.
  This pattern is called "optimistic initialization" —
  the UI renders immediately with sensible defaults instead of
  showing a blank skeleton while waiting for data.
*/
const settings = ref<CompanySettings>({
  maxUploadSizeMb: 50,
  retentionDays: 365,
  allowGuestAccess: false,
  requireOcr: true,
  vectorDbUrl: "",
  ocrEngine: "tesseract-5",
});

const loading = ref(true);
const saving = ref(false);
const saved = ref(false);
const error = ref("");

onMounted(async () => {
  try {
    const data = await $fetch<CompanySettings>("/api/settings/", {
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    settings.value = data;
  } catch (err) {
    // Settings endpoint may not exist in mock yet — keep defaults
    console.warn("settings fetch failed, using defaults");
  } finally {
    loading.value = false;
  }
});

// ─── Save ──────────────────────────────────────────────────────────────────
async function handleSave() {
  saving.value = true;
  error.value = "";

  try {
    await $fetch("/api/settings/", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: settings.value,
    });
    saved.value = true;
    setTimeout(() => {
      saved.value = false;
    }, 3000);
  } catch (err) {
    error.value =
      locale.value === "ar" ? "فشل حفظ الإعدادات" : "Failed to save settings";
  } finally {
    saving.value = false;
  }
}

// ─── Role guard ────────────────────────────────────────────────────────────
/*
  Settings should only be editable by OWNER or ADMIN.
  We read the role from the auth store and disable the form for others.
  This is a frontend-only guard — the real enforcement happens in Django.
  Never rely on frontend role checks for actual security.
  They are only for UX — to prevent accidental edits.
*/
const canEdit = computed(() =>
  ["OWNER", "ADMIN"].includes(authStore.user?.role ?? ""),
);

const ocrEngines = [
  { value: "tesseract-5", label: "Tesseract 5" },
  { value: "paddleocr", label: "PaddleOCR" },
  { value: "easyocr", label: "EasyOCR" },
];

const company = computed(() => companyStore.currentCompany);
const companyName = computed(() =>
  locale.value === "ar" ? company.value?.name : company.value?.nameEn,
);
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <!-- ── HEADER ─────────────────────────────────────────────────── -->
    <div class="mb-6">
      <h1
        class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2"
      >
        <Settings class="w-5 h-5 text-violet-500" />
        {{ locale === "ar" ? "الإعدادات" : "Settings" }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
        {{ companyName }}
      </p>
    </div>

    <!-- Read-only warning for non-admins -->
    <div
      v-if="!canEdit"
      class="flex items-center gap-2.5 px-4 py-3 rounded-xl mb-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-sm"
    >
      <AlertCircle class="w-4 h-4 shrink-0" />
      {{
        locale === "ar"
          ? "عرض فقط — تحتاج صلاحية مسؤول لتعديل الإعدادات"
          : "Read-only — you need Admin or Owner role to edit settings"
      }}
    </div>

    <!-- Skeleton -->
    <div v-if="loading" class="space-y-4">
      <div
        v-for="i in 3"
        :key="i"
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 p-6 animate-pulse h-40"
      />
    </div>

    <div v-else class="space-y-4">
      <!-- ── DOCUMENT SETTINGS ──────────────────────────────────── -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-6"
      >
        <h3
          class="text-sm font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-2"
        >
          <FileText class="w-4 h-4 text-violet-500" />
          {{ locale === "ar" ? "إعدادات المستندات" : "Document Settings" }}
        </h3>

        <div class="space-y-5">
          <!-- Max upload size -->
          <div>
            <label
              class="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 flex items-center gap-1"
            >
              <Upload class="w-3.5 h-3.5" />
              {{
                locale === "ar"
                  ? "الحد الأقصى لحجم الرفع (MB)"
                  : "Max Upload Size (MB)"
              }}
            </label>
            <input
              v-model.number="settings.maxUploadSizeMb"
              type="number"
              min="1"
              max="500"
              :disabled="!canEdit"
              class="w-full px-3 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            />
            <!--
              v-model.number is a modifier that automatically
              converts the input's string value to a JavaScript number.
              Without it, v-model on a number input returns a string,
              which causes type errors in TypeScript.
              In React you'd do: onChange={e => setValue(Number(e.target.value))}
            -->
          </div>

          <!-- Retention days -->
          <div>
            <label
              class="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 flex items-center gap-1"
            >
              <Clock class="w-3.5 h-3.5" />
              {{
                locale === "ar"
                  ? "مدة الاحتفاظ (يوم)"
                  : "Retention Period (days)"
              }}
            </label>
            <input
              v-model.number="settings.retentionDays"
              type="number"
              min="30"
              max="3650"
              :disabled="!canEdit"
              class="w-full px-3 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            />
          </div>

          <!-- Require OCR toggle -->
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
                {{ locale === "ar" ? "فرض OCR" : "Require OCR" }}
              </p>
              <p class="text-xs text-gray-400 mt-0.5">
                {{
                  locale === "ar"
                    ? "معالجة جميع المستندات بـ OCR قبل الفهرسة"
                    : "Process all documents with OCR before indexing"
                }}
              </p>
            </div>
            <button
              :disabled="!canEdit"
              class="relative w-11 h-6 rounded-full transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              :class="
                settings.requireOcr
                  ? 'bg-violet-600'
                  : 'bg-gray-200 dark:bg-gray-700'
              "
              @click="if (canEdit) settings.requireOcr = !settings.requireOcr;"
            >
              <span
                class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                :class="settings.requireOcr ? 'translate-x-5' : 'inset-s-0.5'"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- ── AI & INGESTION SETTINGS ────────────────────────────── -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-6"
      >
        <h3
          class="text-sm font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-2"
        >
          <Cpu class="w-4 h-4 text-emerald-500" />
          {{
            locale === "ar"
              ? "إعدادات الذكاء الاصطناعي"
              : "AI & Ingestion Settings"
          }}
        </h3>

        <div class="space-y-5">
          <!-- OCR engine -->
          <div>
            <label
              class="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5"
            >
              {{ locale === "ar" ? "محرك OCR" : "OCR Engine" }}
            </label>
            <div class="flex gap-2 flex-wrap">
              <button
                v-for="engine in ocrEngines"
                :key="engine.value"
                :disabled="!canEdit"
                :class="
                  settings.ocrEngine === engine.value
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-violet-300'
                "
                class="px-4 py-2 rounded-xl text-xs font-semibold border transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                @click="
                  if (canEdit)
                    settings.ocrEngine =
                      engine.value as CompanySettings['ocrEngine'];
                "
              >
                {{ engine.label }}
              </button>
            </div>
          </div>

          <!-- Vector DB URL -->
          <div>
            <label
              class="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 flex items-center gap-1"
            >
              <Globe class="w-3.5 h-3.5" />
              {{
                locale === "ar"
                  ? "عنوان قاعدة البيانات المتجهة"
                  : "Vector DB URL"
              }}
            </label>
            <input
              v-model="settings.vectorDbUrl"
              type="text"
              placeholder="https://vector-db.internal:6333"
              dir="ltr"
              :disabled="!canEdit"
              class="w-full px-3 py-2.5 text-sm rounded-xl font-mono bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            />
          </div>
        </div>
      </div>

      <!-- ── ACCESS SETTINGS ────────────────────────────────────── -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-6"
      >
        <h3
          class="text-sm font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-2"
        >
          <Users class="w-4 h-4 text-blue-500" />
          {{ locale === "ar" ? "إعدادات الوصول" : "Access Settings" }}
        </h3>

        <!-- Allow guest access -->
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
              {{
                locale === "ar" ? "السماح بالوصول للضيوف" : "Allow Guest Access"
              }}
            </p>
            <p class="text-xs text-gray-400 mt-0.5">
              {{
                locale === "ar"
                  ? "السماح للمستخدمين غير المسجلين بعرض المستندات العامة"
                  : "Allow unauthenticated users to view public documents"
              }}
            </p>
          </div>
          <button
            :disabled="!canEdit"
            class="relative w-11 h-6 rounded-full transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            :class="
              settings.allowGuestAccess
                ? 'bg-violet-600'
                : 'bg-gray-200 dark:bg-gray-700'
            "
            @click="
              if (canEdit)
                settings.allowGuestAccess = !settings.allowGuestAccess;
            "
          >
            <span
              class="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200"
              :class="
                settings.allowGuestAccess ? 'translate-x-5' : 'inset-s-0.5'
              "
            />
          </button>
        </div>
      </div>

      <!-- ── SAVE FEEDBACK ─────────────────────────────────────── -->
      <Transition name="fade">
        <div
          v-if="saved"
          class="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-sm"
        >
          <CheckCircle2 class="w-4 h-4" />
          {{
            locale === "ar" ? "تم حفظ الإعدادات" : "Settings saved successfully"
          }}
        </div>
      </Transition>

      <Transition name="fade">
        <div
          v-if="error"
          class="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-600 dark:text-red-400 text-sm"
        >
          <AlertCircle class="w-4 h-4" />
          {{ error }}
        </div>
      </Transition>

      <!-- ── SAVE BUTTON ────────────────────────────────────────── -->
      <button
        v-if="canEdit"
        :disabled="saving"
        class="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-600/25 hover:shadow-lg hover:shadow-violet-600/30 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
        @click="handleSave"
      >
        <Save class="w-4 h-4" />
        {{
          saving
            ? locale === "ar"
              ? "جاري الحفظ..."
              : "Saving..."
            : locale === "ar"
              ? "حفظ الإعدادات"
              : "Save Settings"
        }}
      </button>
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
