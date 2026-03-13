import { defineStore } from "pinia";
import { ref } from "vue";

export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
}

export const useUiStore = defineStore("ui", () => {
  const toasts = ref<Toast[]>([]);

  function addToast(
    message: string,
    type: ToastType = "info",
    duration = 4000,
  ) {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    toasts.value.push({ id, message, type, duration });
  }

  function removeToast(id: string) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  // Flat methods instead of nested object — avoids Pinia type conflict
  function toastSuccess(msg: string) {
    addToast(msg, "success");
  }
  function toastError(msg: string) {
    addToast(msg, "error");
  }
  function toastWarning(msg: string) {
    addToast(msg, "warning");
  }
  function toastInfo(msg: string) {
    addToast(msg, "info");
  }

  return {
    toasts,
    addToast,
    removeToast,
    toastSuccess,
    toastError,
    toastWarning,
    toastInfo,
  };
});
