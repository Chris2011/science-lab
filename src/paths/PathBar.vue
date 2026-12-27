<script setup lang="ts">
/** How much is there at this station, as a bar with its words above. */
const { share } = defineProps<{ share: number; text: string }>();
</script>

<template>
  <div class="flex flex-col gap-1 text-sm">
    <p>{{ text }}</p>
    <div class="h-2 rounded bg-neutral-content/25" aria-hidden="true">
      <div
        class="h-full min-w-0.5 rounded bg-glow transition-[width] duration-700 motion-reduce:transition-none"
        :style="{ width: `${share * 100}%` }"
      />
    </div>
  </div>
</template>
