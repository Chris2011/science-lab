<script setup lang="ts">
import { computed } from 'vue';
import { elementOf } from '@/elements/elements';
import type { PlacedAtom } from './molecules';

/** A small flat drawing of atoms seen from the front, far ones first. Decorative: the name stands next to it. */
const { atoms } = defineProps<{ atoms: PlacedAtom[] }>();

const PADDING = 1.1;
const balls = computed(() =>
  atoms
    .toSorted((a, b) => a[3] - b[3])
    .map(([symbol, x, y], id) => ({ id, x, y: -y, r: (elementOf(symbol).radius ?? 170) / 230, color: elementOf(symbol).color })),
);
const viewBox = computed(() => {
  const width = Math.max(...balls.value.map((b) => Math.abs(b.x))) + PADDING;
  const height = Math.max(...balls.value.map((b) => Math.abs(b.y))) + PADDING;
  return `${-width} ${-height} ${width * 2} ${height * 2}`;
});
</script>

<template>
  <svg :viewBox="viewBox" aria-hidden="true">
    <circle
      v-for="ball in balls"
      :key="ball.id"
      :cx="ball.x"
      :cy="ball.y"
      :r="ball.r"
      :fill="ball.color"
      stroke="black"
      stroke-opacity="0.35"
      stroke-width="0.06"
    />
  </svg>
</template>
