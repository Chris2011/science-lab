<script setup lang="ts">
import SlIcon from './SlIcon.vue';

/** An empty state: icon, title, one sentence and an optional action (default slot). */
const { icon = 'inbox', title, text } = defineProps<{ icon?: string; title: string; text?: string }>();
</script>

<template>
  <div class="flex flex-col items-center gap-2 px-6 py-12 text-center">
    <span class="mb-1 grid size-14 place-items-center rounded-full bg-base-200 text-primary"><SlIcon :name="icon" :size="26" /></span>
    <p class="text-lg font-semibold">{{ title }}</p>
    <p v-if="text" class="max-w-sm text-sm opacity-70">{{ text }}</p>
    <slot />
  </div>
</template>
