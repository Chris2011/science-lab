<script setup lang="ts">
import type { PeaId } from './cross';
import { colorOf, isRound } from './peaScene';

/** A seed as a small picture; its name has to stand beside it or in `label`. */
const { pea, label } = defineProps<{ pea: PeaId; label?: string }>();
</script>

<template>
  <svg
    viewBox="0 0 20 20"
    class="size-6 shrink-0"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
  >
    <circle v-if="isRound(pea)" cx="10" cy="10" r="8" :fill="colorOf(pea)" />
    <g v-else>
      <path d="M10 2 13 4 17 5 16.5 9 18 12.5 14.5 14.5 13 18 9.5 16.5 5.5 17.5 5 13.5 2 11 4 7.5 4 4 7.5 4.5Z" :fill="colorOf(pea)" />
      <path
        d="M7 7 9.5 9 8 12M12 6.5 13 10 11.5 13.5"
        fill="none"
        stroke="black"
        stroke-opacity="0.45"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>
