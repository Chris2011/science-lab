<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { MOST, solubilityAt, type SubstanceId } from './solubility';

/** How much dissolves at which temperature; the dot is what is in the glass. */
const { substance, celsius, grams } = defineProps<{ substance: SubstanceId; celsius: number; grams: number }>();
const { t, n } = useI18n();

const LEFT = 18;
const TOP = 5;
const WIDTH = 124;
const HEIGHT = 56;
const x = (degrees: number) => LEFT + (degrees / 100) * WIDTH;
const y = (amount: number) => TOP + (1 - amount / MOST[substance]) * HEIGHT;
const line = computed(() =>
  Array.from({ length: 51 }, (_, i) => `${x(i * 2).toFixed(2)},${y(solubilityAt(substance, i * 2)).toFixed(2)}`).join(' '),
);
</script>

<template>
  <svg viewBox="0 0 150 76" role="img" class="w-full text-base-content" :aria-label="t('solutions.curve')">
    <g v-for="share in [0, 0.5, 1]" :key="share">
      <line
        :x1="LEFT"
        :x2="LEFT + WIDTH"
        :y1="y(share * MOST[substance])"
        :y2="y(share * MOST[substance])"
        stroke="currentColor"
        stroke-width="0.3"
        opacity="0.4"
      />
      <text :x="LEFT - 2" :y="y(share * MOST[substance]) + 1.6" font-size="4.4" text-anchor="end" fill="currentColor">
        {{ n(share * MOST[substance], { maximumFractionDigits: 3 }) }} g
      </text>
    </g>
    <text
      v-for="mark in [0, 25, 50, 75]"
      :key="mark"
      :x="x(mark)"
      :y="TOP + HEIGHT + 7"
      font-size="4.4"
      text-anchor="middle"
      fill="currentColor"
    >
      {{ mark }} °C
    </text>
    <text :x="LEFT + WIDTH" :y="TOP + HEIGHT + 7" font-size="4.4" text-anchor="end" fill="currentColor">100 °C</text>
    <polyline :points="line" fill="none" class="stroke-primary" stroke-width="1.2" stroke-linejoin="round" />
    <circle :cx="x(celsius)" :cy="y(grams)" r="2.6" class="fill-warning stroke-base-100" stroke-width="0.8" />
  </svg>
</template>
