<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { HEAT_RANGE, shareInBalance, shareReached } from './ammonia';

/** Ammonia over the temperature: what would be possible and what is reached. */
const { celsius, bar, iron } = defineProps<{ celsius: number; bar: number; iron: boolean }>();
const { t, n } = useI18n();

const [LEFT, TOP, WIDTH, HEIGHT] = [14, 4, 130, 50];
const { min, max } = HEAT_RANGE;
const x = (at: number) => LEFT + ((at - min) / (max - min)) * WIDTH;
const y = (share: number) => TOP + (1 - share) * HEIGHT;
const line = (shareAt: (at: number) => number) =>
  Array.from({ length: 61 }, (_, i) => min + (i * (max - min)) / 60)
    .map((at) => `${x(at).toFixed(1)},${y(shareAt(at)).toFixed(1)}`)
    .join(' ');
const possible = computed(() => line((at) => shareInBalance(at, bar)));
const reached = computed(() => line((at) => shareReached(at, bar, iron)));
</script>

<template>
  <svg viewBox="0 0 150 70" role="img" class="w-full text-base-content" :aria-label="t('equilibrium.curve')">
    <g v-for="share in [0, 0.5, 1]" :key="share">
      <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(share)" :y2="y(share)" stroke="currentColor" stroke-width="0.2" opacity="0.5" />
      <text :x="LEFT - 1.5" :y="y(share) + 1.5" font-size="4.2" text-anchor="end" fill="currentColor">
        {{ n(share, { style: 'percent' }) }}
      </text>
    </g>
    <text
      v-for="at in [300, 400, 500, 600]"
      :key="at"
      :x="x(at)"
      :y="y(0) + 6"
      font-size="4.2"
      :text-anchor="at === 600 ? 'end' : 'middle'"
      fill="currentColor"
    >
      {{ n(at) }} °C
    </text>
    <polyline :points="possible" fill="none" class="stroke-secondary" stroke-width="1" stroke-dasharray="3 1.5" />
    <polyline :points="reached" fill="none" class="stroke-warning" stroke-width="1.4" />
    <line :x1="x(celsius)" :x2="x(celsius)" :y1="TOP" :y2="y(0)" stroke="currentColor" stroke-width="0.5" />
    <g v-for="(id, i) in ['possible', 'reached'] as const" :key="id">
      <line
        :x1="LEFT + i * 62"
        :x2="LEFT + 8 + i * 62"
        y1="66"
        y2="66"
        :class="i ? 'stroke-warning' : 'stroke-secondary'"
        stroke-width="1.2"
        :stroke-dasharray="i ? undefined : '3 1.5'"
      />
      <text :x="LEFT + 10 + i * 62" y="67.5" font-size="4.2" fill="currentColor">{{ t(`equilibrium.${id}`) }}</text>
    </g>
  </svg>
</template>
