<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

/** Share (0–1) of the balls in pairs, one value for each `every` seconds; the axis is `span` seconds long. */
const { shares, every, span } = defineProps<{ shares: number[]; every: number; span: number }>();
const { t, n } = useI18n();

const LEFT = 18;
const TOP = 4;
const WIDTH = 126;
const HEIGHT = 44;
const x = (seconds: number) => LEFT + (seconds / span) * WIDTH;
const y = (share: number) => TOP + (1 - share) * HEIGHT;
const line = computed(() => shares.map((share, i) => `${x(i * every).toFixed(2)},${y(share).toFixed(2)}`).join(' '));
</script>

<template>
  <svg viewBox="0 0 150 60" role="img" class="w-full text-base-content" :aria-label="t('rates.curve')">
    <g v-for="mark in [0, 0.5, 1]" :key="mark">
      <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
      <text :x="LEFT - 2" :y="y(mark) + 1.6" font-size="4.6" text-anchor="end" fill="currentColor">{{ n(mark * 100) }} %</text>
    </g>
    <text
      v-for="mark in [0, span / 2, span]"
      :key="mark"
      :x="x(mark)"
      :y="TOP + HEIGHT + 7"
      font-size="4.6"
      text-anchor="middle"
      fill="currentColor"
    >
      {{ n(mark) }} s
    </text>
    <polyline :points="line" fill="none" class="stroke-primary" stroke-width="1.2" stroke-linejoin="round" />
  </svg>
</template>
