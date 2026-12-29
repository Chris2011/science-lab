<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { COUNT, expectedAt, leftAt, SPAN } from './decay';

/** What the law expects as a dashed line, what really happened so far as a solid one. */
const { decays, time } = defineProps<{ decays: number[]; time: number }>();
const { t, n } = useI18n();

const LEFT = 16;
const TOP = 4;
const WIDTH = 128;
const HEIGHT = 58;
const x = (halves: number) => LEFT + (halves / SPAN) * WIDTH;
const y = (count: number) => TOP + (1 - count / COUNT) * HEIGHT;
const point = (halves: number, count: number) => `${x(halves).toFixed(2)},${y(count).toFixed(2)}`;
const law = Array.from({ length: 81 }, (_, i) => point((i / 80) * SPAN, expectedAt((i / 80) * SPAN))).join(' ');
const measured = computed(() => {
  const steps = Math.ceil(time * 20);
  return Array.from({ length: steps + 1 }, (_, i) => Math.min(time, i / 20))
    .map((halves) => point(halves, leftAt(decays, halves)))
    .join(' ');
});
</script>

<template>
  <svg viewBox="0 0 150 78" role="img" class="w-full text-base-content" :aria-label="t('radioactivity.curve')">
    <g v-for="mark in [0, COUNT / 4, COUNT / 2, COUNT]" :key="mark">
      <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
      <text :x="LEFT - 2" :y="y(mark) + 1.6" font-size="4.6" text-anchor="end" fill="currentColor">{{ n(mark) }}</text>
    </g>
    <text
      v-for="mark in [0, 2, 4, 6, 8]"
      :key="mark"
      :x="x(mark)"
      :y="TOP + HEIGHT + 6"
      font-size="4.6"
      text-anchor="middle"
      fill="currentColor"
    >
      {{ mark }}
    </text>
    <text :x="LEFT + WIDTH" :y="TOP + HEIGHT + 12" font-size="4.6" text-anchor="end" fill="currentColor">
      {{ t('radioactivity.halves') }}
    </text>
    <polyline :points="law" fill="none" stroke="currentColor" stroke-width="0.6" stroke-dasharray="2 1.5" opacity="0.7" />
    <polyline :points="measured" fill="none" class="stroke-primary" stroke-width="1.2" stroke-linejoin="round" />
    <circle :cx="x(time)" :cy="y(leftAt(decays, time))" r="2.2" class="fill-primary stroke-base-100" stroke-width="0.7" />
  </svg>
</template>
