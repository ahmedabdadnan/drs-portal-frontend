<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useCompanyStore } from '~/stores/company'

const authStore    = useAuthStore()
const companyStore = useCompanyStore()

// Restore persisted session before any page renders.
// This is the equivalent of initializing Zustand from localStorage
// in a Next.js _app.tsx or root layout.
authStore.restoreSession()
companyStore.restoreCompany()
</script>

<template>
  <!--
    NuxtPage renders the current page component — exactly like
    {children} in Next.js root layout, or <Outlet /> in React Router.

    NuxtLayout wraps NuxtPage with the appropriate layout file
    from the layouts/ directory. Default layout is layouts/default.vue.
    Pages can override this with definePageMeta({ layout: 'bare' }).
  -->
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>