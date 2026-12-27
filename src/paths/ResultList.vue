<script setup lang="ts">
/** Calculated values in large type, each with what it means. */
defineProps<{ results: { value: string; text: string }[] }>();
</script>

<template>
  <dl class="grid gap-px overflow-hidden rounded-box bg-base-300 sm:grid-cols-2 lg:grid-cols-4">
    <div v-for="{ value, text } in results" :key="text" class="flex flex-col-reverse justify-end gap-1 bg-base-200 p-5">
      <dt>{{ text }}</dt>
      <dd class="text-4xl font-extrabold tabular-nums">{{ value }}</dd>
    </div>
  </dl>
</template>
