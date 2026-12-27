<script setup lang="ts">
import { computed } from 'vue';
import { seededRandom } from '@/shared/random';
import type { Shade } from './population';

const { beetles, ground, label } = defineProps<{ beetles: Shade[]; ground: number; label: string }>();

const COLUMNS = 8;
/** Every beetle keeps its spot, a little off the grid. */
const random = seededRandom(5);
const SPOTS = Array.from({ length: 48 }, (_, i) => ({
  x: (i % COLUMNS) * 12 + 7 + random() * 5,
  y: Math.floor(i / COLUMNS) * 11 + 6 + random() * 4,
  turn: random() * 360,
}));
const grey = (shade: number) => `hsl(80 ${20 + shade * 10}% ${8 + shade * 80}%)`;
const placed = computed(() => beetles.map((shade, i) => ({ ...SPOTS[i]!, id: i, color: grey(shade) })));
</script>

<template>
  <svg viewBox="0 0 104 72" role="img" :aria-label="label" class="w-full rounded-box" :style="{ background: grey(ground) }">
    <g
      v-for="beetle in placed"
      :key="beetle.id"
      :transform="`translate(${beetle.x} ${beetle.y}) rotate(${beetle.turn})`"
      :style="{ fill: beetle.color, stroke: beetle.color }"
      class="transition-colors duration-250"
    >
      <path d="M-2 -1.6 L-3.4 -2.4 M-2.3 0 L-3.8 0 M-2 1.6 L-3.4 2.4 M2 -1.6 L3.4 -2.4 M2.3 0 L3.8 0 M2 1.6 L3.4 2.4" stroke-width="0.45" />
      <ellipse rx="2.3" ry="3" />
      <circle cy="-3.1" r="1.2" />
      <path d="M0 -2.4 V3" stroke="black" stroke-opacity="0.3" stroke-width="0.3" />
    </g>
  </svg>
</template>
