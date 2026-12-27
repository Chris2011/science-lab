<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import AppHeader from './AppHeader.vue';

const { t } = useI18n();
</script>

<template>
  <a
    href="#main"
    class="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:rounded-field focus:bg-base-content focus:p-3 focus:text-base-100"
    >{{ t('nav.skip') }}</a
  >
  <AppHeader />
  <main id="main" tabindex="-1" class="mx-auto max-w-7xl px-4 py-8 outline-none">
    <RouterView />
  </main>
</template>
