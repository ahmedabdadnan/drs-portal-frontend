import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { User } from "../types/api";



export const useAuthStore = defineStore("auth", () => {
  // ─── State ────────────────────────────────────────────────────────────────
  // ref() here = useState() in React
  const token = ref<string | null>(null);
  const refreshToken = ref<string | null>(null);
  const user = ref<User | null>(null);

  // ─── Getters ──────────────────────────────────────────────────────────────
  // computed() here = useMemo() in React
  const isAuthenticated = computed(() => !!token.value);
  const userId = computed(() => user.value?.id ?? null);

  // ─── Actions ──────────────────────────────────────────────────────────────
  // Plain functions = your store methods

  function setSession(accessToken: string, refresh: string, userData: User) {
    token.value = accessToken;
    refreshToken.value = refresh;
    user.value = userData;

    // Persist to localStorage so session survives page refresh
    localStorage.setItem("drs_token", accessToken);
    localStorage.setItem("drs_refresh_token", refresh);
    localStorage.setItem("drs_user", JSON.stringify(userData));
  }

  function restoreSession() {
    // Called once on app boot — reads persisted session back into store
    const storedToken = localStorage.getItem("drs_token");
    const storedRefresh = localStorage.getItem("drs_refresh_token");
    const storedUser = localStorage.getItem("drs_user");

    if (storedToken && storedUser) {
      token.value = storedToken;
      refreshToken.value = storedRefresh;
      user.value = JSON.parse(storedUser);
    }
  }

  function clearSession() {
    token.value = null;
    refreshToken.value = null;
    user.value = null;

    localStorage.removeItem("drs_token");
    localStorage.removeItem("drs_refresh_token");
    localStorage.removeItem("drs_user");
  }

  return {
    // State
    token,
    refreshToken,
    user,
    // Getters
    isAuthenticated,
    userId,
    // Actions
    setSession,
    restoreSession,
    clearSession,
  };
});
