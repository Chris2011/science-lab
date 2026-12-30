<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { BINS, chanceAt, type Slits } from './slits';

/** Bars: hits so far at each place of the screen. Line: what the calculation says. */
const { bins, slits } = defineProps<{ bins: number[]; slits: Slits }>();
const { t } = useI18n();

const WIDTH = 150;
const HEIGHT = 46;
const chances = computed(() => Array.from({ length: BINS }, (_, i) => chanceAt(((i + 0.5) / BINS) * 2 - 1, slits)));
/** Hits a place with chance 1 should have by now. */
const full = computed(() => bins.reduce((sum, hits) => sum + hits, 0) / chances.value.reduce((sum, chance) => sum + chance, 0));
const top = computed(() => Math.max(1, full.value * 1.15, ...bins));
const line = computed(() =>
  Array.from({ length: 301 }, (_, i) => {
    const share = i / 300;
    return `${(share * WIDTH).toFixed(2)},${(HEIGHT - (chanceAt(share * 2 - 1, slits) * full.value * HEIGHT) / top.value).toFixed(2)}`;
  }).join(' '),
);
</script>

<template>
  <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT + 1}`" role="img" class="w-full text-base-content" :aria-label="t('quantum.hitsChart')">
    <rect
      v-for="(hits, i) in bins"
      :key="i"
      :x="(i * WIDTH) / BINS + 0.25"
      :y="HEIGHT - (hits / top) * HEIGHT"
      :width="WIDTH / BINS - 0.5"
      :height="(hits / top) * HEIGHT"
      class="fill-primary"
    />
    <polyline :points="line" fill="none" class="stroke-warning" stroke-width="0.9" stroke-linejoin="round" />
    <line x1="0" :x2="WIDTH" :y1="HEIGHT" :y2="HEIGHT" stroke="currentColor" stroke-width="0.4" />
  </svg>
</template>
