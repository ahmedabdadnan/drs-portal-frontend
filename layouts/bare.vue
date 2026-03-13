<script setup lang="ts">
// This layout has no logic — it's purely structural.
// But we still need the script block for the lang="ts" attribute
// which tells Vue this component uses TypeScript.

const { locale, setLocale } = useI18n();

function toggleLang() {
  setLocale(locale.value === "ar" ? "en" : "ar");
}
</script>

<template>
  <!--
    This is the Vue equivalent of a React layout component.
    Instead of {children}, Vue uses <slot />.
    Whatever page renders inside this layout gets injected at <slot />.

    min-h-screen          = full viewport height
    bg-gradient-to-br     = diagonal gradient background (matches prototype)
    the dark: variants    = applied when <html> has class="dark"
  -->
  <div
    class="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-slate-100 dark:from-gray-950 dark:via-violet-950 dark:to-gray-900 flex flex-col items-center justify-center p-4"
  >
    <slot />
  </div>
</template>
