<script setup lang="ts">
import { type PictogramId, SYMBOLS } from './pictograms';

/** One GHS pictogram: the red square on its corner, with the black symbol inside. */
const { id, label, size = 56 } = defineProps<{ id: PictogramId; label: string; size?: number }>();
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 120 120" role="img" :aria-label="label">
    <title>{{ label }}</title>
    <g transform="rotate(45 60 60)">
      <rect x="18" y="18" width="84" height="84" rx="4" fill="#ffffff" stroke="#d3212c" stroke-width="9" />
    </g>
    <g transform="translate(10 10)">
      <path :d="SYMBOLS[id]" fill="#111111" fill-rule="evenodd" />
    </g>
  </svg>
</template>
