<script setup lang="ts">
import { computed } from 'vue';
import { ICONS } from './icons';

/**
 * An icon of the library's set by name (see icons.ts). Decorative by default; give `label` when it carries meaning.
 * Unknown names fall back to `circle`.
 */
const { name, size = 16, label } = defineProps<{ name: string; size?: number; label?: string }>();
const icon = computed(() => ICONS[name] ?? ICONS.circle!);
</script>

<template>
  <component
    :is="icon"
    :size="size"
    :stroke-width="1.8"
    class="shrink-0"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label"
    :role="label ? 'img' : undefined"
  />
</template>
