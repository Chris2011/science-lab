<script setup lang="ts">
import { useSettings } from '@/settings/settings';

// applies the theme on <html> from the first render
useSettings();
</script>

<template>
  <main id="main" class="mx-auto min-h-dvh max-w-3xl px-4 py-10">
    <RouterView />
  </main>
</template>
