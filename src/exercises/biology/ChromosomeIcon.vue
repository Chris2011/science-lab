<script setup lang="ts">
import { PARENT_COLORS } from '@/division/divisionScene';

/** One half of a chromosome, or both joined in the middle. The longer it is, the lower the number of its pair. */
const { pair, parent, whole = false } = defineProps<{ pair: number; parent: 0 | 1; whole?: boolean }>();
const arm = () => 14 - pair * 3;
</script>

<template>
  <svg
    viewBox="0 0 18 36"
    class="h-12 w-6"
    aria-hidden="true"
    fill="none"
    :stroke="PARENT_COLORS[parent]"
    stroke-width="6"
    stroke-linecap="round"
  >
    <template v-if="whole">
      <path :d="`M4,${18 - arm()} Q10,18 4,${18 + arm()}`" />
      <path :d="`M14,${18 - arm()} Q8,18 14,${18 + arm()}`" />
    </template>
    <path v-else :d="`M9,${18 - arm()} V${18 + arm()}`" />
  </svg>
</template>
