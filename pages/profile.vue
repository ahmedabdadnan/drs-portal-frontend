<script setup lang="ts">
import { ref, computed } from "vue";
import {
  UserCircle,
  Mail,
  Shield,
  Building2,
  Calendar,
  Key,
  LogOut,
  CheckCircle2,
} from "lucide-vue-next";
import { useAuthStore } from "~/stores/auth";
import { useCompanyStore } from "~/stores/company";
import { Switch } from "~/components/ui/switch";
/*
  This page is mostly read-only — it displays the current user's
  session info pulled from the Pinia stores we built earlier.
  No API call needed here because the auth store already has
  everything from the login response.

  This is an important frontend pattern: not every page needs
  to fetch data. If the data is already in a store, read from
  the store directly.
*/
const { locale, setLocale } = useI18n();
const colorMode = useColorMode();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const router = useRouter();

const user = computed(() => authStore.user);
const company = computed(() => companyStore.currentCompany);

// ─── Display helpers ───────────────────────────────────────────────────────
const userName = computed(() => {
  if (!user.value) return "";
  return locale.value === "ar" ? user.value.name : user.value.nameEn;
});

const companyName = computed(() => {
  if (!company.value) return "";
  return locale.value === "ar" ? company.value.name : company.value.nameEn;
});

const roleColors: Record<string, string> = {
  OWNER: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  ADMIN: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  MANAGER:
    "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
  MEMBER: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  VIEWER: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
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

const roleDescriptions: Record<string, Record<string, string>> = {
  ar: {
    OWNER: "وصول كامل لجميع الموارد والإعدادات",
    ADMIN: "إدارة المستخدمين والمستندات والمشاريع",
    MANAGER: "إدارة المستندات والمشاريع",
    MEMBER: "رفع المستندات وعرضها",
    VIEWER: "عرض المستندات فقط",
  },
  en: {
    OWNER: "Full access to all resources and settings",
    ADMIN: "Manage users, documents, and projects",
    MANAGER: "Manage documents and projects",
    MEMBER: "Upload and view documents",
    VIEWER: "View documents only",
  },
};

// ─── Logout ────────────────────────────────────────────────────────────────
async function handleLogout() {
  await $fetch("/api/auth/logout/", { method: "POST" }).catch(() => {});
  authStore.clearSession();
  companyStore.clearCompany();
  router.push("/login");
}

// ─── Password change (placeholder — wired to real API later) ───────────────
const showPasswordForm = ref(false);
const passwordSaved = ref(false);
const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const passwordError = ref("");

function handlePasswordChange() {
  passwordError.value = "";

  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    passwordError.value =
      locale.value === "ar" ? "جميع الحقول مطلوبة" : "All fields are required";
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    passwordError.value =
      locale.value === "ar"
        ? "كلمتا المرور غير متطابقتين"
        : "Passwords do not match";
    return;
  }

  if (newPassword.value.length < 8) {
    passwordError.value =
      locale.value === "ar"
        ? "كلمة المرور يجب أن تكون 8 أحرف على الأقل"
        : "Password must be at least 8 characters";
    return;
  }

  // In real implementation: POST to /api/auth/password/change/
  passwordSaved.value = true;
  showPasswordForm.value = false;
  currentPassword.value = "";
  newPassword.value = "";
  confirmPassword.value = "";

  setTimeout(() => {
    passwordSaved.value = false;
  }, 3000);
}

const langToggle = computed({
  get: () => locale.value === "ar",
  set: (val) => {
    console.log("LangToggle set", val);
    setLocale(val ? "ar" : "en");
  },
});

const themeToggle = computed({
  get: () => colorMode.preference === "dark",
  set: (val) => {
    colorMode.preference = val ? "dark" : "light";
  },
});
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <!-- ── HEADER ─────────────────────────────────────────────────── -->
    <div class="mb-6">
      <h1 class="text-xl font-bold text-gray-900 dark:text-white">
        {{ locale === "ar" ? "الملف الشخصي" : "Profile" }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
        {{
          locale === "ar"
            ? "معلومات حسابك وجلستك الحالية"
            : "Your account and session information"
        }}
      </p>
    </div>

    <div class="space-y-4">
      <!-- ── USER CARD ──────────────────────────────────────────── -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-6"
      >
        <!-- Avatar + name -->
        <div class="flex items-center gap-4 mb-6">
          <div
            class="w-16 h-16 rounded-2xl bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 flex items-center justify-center text-2xl font-bold ring-4 ring-violet-100 dark:ring-violet-900/20"
          >
            {{ user?.avatar ?? "?" }}
          </div>
          <div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">
              {{ userName }}
            </h2>
            <p class="text-sm text-gray-400 mt-0.5" dir="ltr">
              {{ user?.email }}
            </p>
            <!-- Role badge -->
            <span
              v-if="user?.role"
              :class="roleColors[user.role]"
              class="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
            >
              {{ roleLabels[locale]?.[user.role] ?? user.role }}
            </span>
          </div>
        </div>

        <!-- Info grid -->
        <!--
          CSS Grid with auto-fill columns.
          grid-cols-1 on mobile, grid-cols-2 on sm+ screens.
          Each cell shows a label + value pair.
          This is a very common pattern for detail/profile pages.
        -->
        <div
          class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-gray-100 dark:border-gray-800"
        >
          <div class="flex items-start gap-3">
            <div
              class="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0"
            >
              <Mail class="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <p class="text-xs text-gray-400 mb-0.5">
                {{ locale === "ar" ? "البريد الإلكتروني" : "Email" }}
              </p>
              <p
                class="text-sm font-medium text-gray-700 dark:text-gray-200"
                dir="ltr"
              >
                {{ user?.email }}
              </p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <div
              class="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0"
            >
              <Shield class="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <p class="text-xs text-gray-400 mb-0.5">
                {{ locale === "ar" ? "الصلاحية" : "Role" }}
              </p>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
                {{ roleLabels[locale]?.[user?.role ?? "VIEWER"] }}
              </p>
              <p class="text-xs text-gray-400 mt-0.5">
                {{ roleDescriptions[locale]?.[user?.role ?? "VIEWER"] }}
              </p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <div
              class="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0"
            >
              <Building2 class="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <p class="text-xs text-gray-400 mb-0.5">
                {{ locale === "ar" ? "الشركة الحالية" : "Current Company" }}
              </p>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
                {{ companyName }}
              </p>
              <p class="text-xs font-mono text-gray-400 mt-0.5">
                {{ company?.code }}
              </p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <div
              class="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0"
            >
              <UserCircle class="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <p class="text-xs text-gray-400 mb-0.5">
                {{ locale === "ar" ? "معرف المستخدم" : "User ID" }}
              </p>
              <p class="text-sm font-mono text-gray-700 dark:text-gray-200">
                {{ user?.id }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- ── PREFERENCES ────────────────────────────────────────── -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-6"
      >
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-4">
          {{ locale === "ar" ? "التفضيلات" : "Preferences" }}
        </h3>

        <div class="space-y-3">
          <!-- Language preference -->
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
                {{ locale === "ar" ? "اللغة" : "Language" }}
              </p>
              <p class="text-xs text-gray-400 mt-0.5">
                {{ locale === "ar" ? "العربية (RTL)" : "English (LTR)" }}
              </p>
            </div>
            <!--
              This is a toggle switch — built entirely with Tailwind.
              The outer div acts as the track, the inner div is the thumb.
              We use :class to move the thumb left/right based on locale.
              No JavaScript animation library needed — CSS transition handles it.
            -->
            <Switch dir="ltr" v-model="langToggle" />
          </div>

          <div class="h-px bg-gray-100 dark:bg-gray-800" />

          <!-- Theme preference -->
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-200">
                {{ locale === "ar" ? "المظهر" : "Theme" }}
              </p>
              <p class="text-xs text-gray-400 mt-0.5">
                {{
                  colorMode.value === "dark"
                    ? locale === "ar"
                      ? "داكن"
                      : "Dark mode"
                    : locale === "ar"
                      ? "فاتح"
                      : "Light mode"
                }}
              </p>
            </div>
            <Switch dir="ltr" v-model="themeToggle" />
          </div>
        </div>
      </div>

      <!-- ── SECURITY ───────────────────────────────────────────── -->
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm p-6"
      >
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-4">
          {{ locale === "ar" ? "الأمان" : "Security" }}
        </h3>

        <!-- Password changed success -->
        <Transition name="fade">
          <div
            v-if="passwordSaved"
            class="flex items-center gap-2 mb-4 px-3 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-sm"
          >
            <CheckCircle2 class="w-4 h-4" />
            {{
              locale === "ar"
                ? "تم تغيير كلمة المرور"
                : "Password changed successfully"
            }}
          </div>
        </Transition>

        <!-- Change password toggle -->
        <button
          class="flex items-center gap-2 text-sm font-medium text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
          @click="showPasswordForm = !showPasswordForm"
        >
          <Key class="w-4 h-4" />
          {{ locale === "ar" ? "تغيير كلمة المرور" : "Change Password" }}
        </button>

        <!-- Password form -->
        <!--
          v-if completely removes this from the DOM when false.
          This is different from v-show which just hides it.
          Use v-if when you want form state to reset on close —
          removing from DOM clears all input values automatically.
          Use v-show when you need to preserve state while hidden.
        -->
        <div v-if="showPasswordForm" class="mt-4 space-y-3">
          <div
            v-if="passwordError"
            class="px-3 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-600 dark:text-red-400 text-xs"
          >
            {{ passwordError }}
          </div>

          <input
            v-model="currentPassword"
            type="password"
            :placeholder="
              locale === 'ar' ? 'كلمة المرور الحالية' : 'Current password'
            "
            class="w-full px-3 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-colors"
          />

          <input
            v-model="newPassword"
            type="password"
            :placeholder="
              locale === 'ar' ? 'كلمة المرور الجديدة' : 'New password'
            "
            class="w-full px-3 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-colors"
          />

          <input
            v-model="confirmPassword"
            type="password"
            :placeholder="
              locale === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm new password'
            "
            class="w-full px-3 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-colors"
          />

          <div class="flex gap-2">
            <button
              class="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-sm shadow-violet-600/25 transition-all"
              @click="handlePasswordChange"
            >
              {{ locale === "ar" ? "حفظ" : "Save" }}
            </button>
            <button
              class="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              @click="showPasswordForm = false"
            >
              {{ locale === "ar" ? "إلغاء" : "Cancel" }}
            </button>
          </div>
        </div>
      </div>

      <!-- ── SIGN OUT ────────────────────────────────────────────── -->
      <button
        class="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold text-red-500 dark:text-red-400 border border-red-100 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
        @click="handleLogout"
      >
        <LogOut class="w-4 h-4" />
        {{ locale === "ar" ? "تسجيل الخروج" : "Sign Out" }}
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
