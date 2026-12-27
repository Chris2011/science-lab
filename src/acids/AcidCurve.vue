<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ACID_ML, type AcidId, type Indicator, phAfter } from './acids';

/** pH against the added base. The slider beside it moves the dot, so it doubles as the reading line. */
const { acid, base, most, indicator } = defineProps<{ acid: AcidId; base: number; most: number; indicator: Indicator }>();
const { t, n } = useI18n();

const LEFT = 16;
const TOP = 5;
const WIDTH = 126;
const HEIGHT = 70;
const x = (ml: number) => LEFT + (ml / most) * WIDTH;
const y = (ph: number) => TOP + (1 - ph / 14) * HEIGHT;
const line = computed(() =>
  Array.from({ length: most * 8 + 1 }, (_, i) => `${x(i / 8).toFixed(2)},${y(phAfter(acid, i / 8)).toFixed(2)}`).join(' '),
);
const ph = computed(() => phAfter(acid, base));
</script>

<template>
  <svg
    viewBox="0 0 150 92"
    role="img"
    class="w-full text-base-content"
    :aria-label="t('acids.mix.curve', { base, ph: n(ph, { maximumFractionDigits: 1 }) })"
  >
    <rect :x="LEFT" :width="WIDTH" :y="y(indicator.to)" :height="y(indicator.from) - y(indicator.to)" fill="currentColor" opacity="0.1" />
    <text :x="LEFT + 2" :y="(y(indicator.from) + y(indicator.to)) / 2 + 1.6" font-size="4.6" fill="currentColor">
      {{ t('acids.mix.range') }}
    </text>
    <g v-for="mark in [0, 7, 14]" :key="mark">
      <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
      <text :x="LEFT - 2" :y="y(mark) + 1.8" font-size="5" text-anchor="end" fill="currentColor">{{ mark }}</text>
    </g>
    <text x="1" :y="y(10.5) + 1.8" font-size="5" fill="currentColor">pH</text>
    <text
      v-for="ml in [0, ACID_ML, most]"
      :key="ml"
      :x="x(ml)"
      :y="TOP + HEIGHT + 7"
      font-size="5"
      text-anchor="middle"
      fill="currentColor"
    >
      {{ ml }} ml
    </text>
    <polyline :points="line" fill="none" class="stroke-primary" stroke-width="1" stroke-linejoin="round" />
    <line :x1="x(base)" :x2="x(base)" :y1="TOP" :y2="TOP + HEIGHT" stroke="currentColor" stroke-width="0.3" stroke-dasharray="1.5 1.5" />
    <circle :cx="x(base)" :cy="y(ph)" r="2.4" class="fill-primary stroke-base-100" stroke-width="0.8" />
  </svg>
</template>
