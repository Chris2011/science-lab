<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { PATHS } from '@/topics/topics';
import TopicLink from './TopicLink.vue';

/** The paths through several subjects, on the colours of all three. */
const { t } = useI18n();
</script>

<template>
  <section
    id="paths"
    data-theme="science-lab-dark"
    class="scroll-mt-4 rounded-box bg-linear-to-r from-physics via-biology to-chemistry p-6 text-neutral-content sm:p-8"
  >
    <h2 class="text-3xl font-extrabold tracking-tight">{{ t('home.paths') }}</h2>
    <ul class="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <li v-for="{ id, path } in PATHS" :key="id"><TopicLink :id="id" :path="path" /></li>
    </ul>
  </section>
</template>
