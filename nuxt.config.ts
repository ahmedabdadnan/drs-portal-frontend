import { resolve } from "path";

export default defineNuxtConfig({
  ssr: false,
  srcDir: ".",

  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxtjs/color-mode",
    "@nuxtjs/i18n",
    "@pinia/nuxt",
    "shadcn-nuxt",
  ],

  vite: {
    optimizeDeps: {
      exclude: ["msw"],
    },
  },

  colorMode: {
    classSuffix: "",
    preference: "light",
    fallback: "light",
    storageKey: "drs_theme",
  },

  i18n: {
    locales: [
      { code: "ar", dir: "rtl", file: "ar.json", name: "العربية" },
      { code: "en", dir: "ltr", file: "en.json", name: "English" },
    ],
    defaultLocale: "ar",
    langDir: resolve(__dirname, "i18n"), // ← absolute path, no ambiguity
    strategy: "no_prefix",
  },

  pinia: {
    storesDirs: ["./stores/**"],
  },

  shadcn: {
    prefix: "",
    componentDir: "@/components/ui",
  },

  css: ["./assets/css/main.css"],

  components: true,
  devtools: { enabled: true },
});
