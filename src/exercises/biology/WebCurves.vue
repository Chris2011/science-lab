<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { PER_YEAR, YEARS } from './web';

/** How the numbers change over the years, each compared to its own start; the bright band is allowed. */
const { states, names, band } = defineProps<{ states?: number[][]; names: string[]; band: readonly [number, number] }>();
const { t, n } = useI18n();

const [LEFT, TOP, WIDTH, HEIGHT, MOST] = [16, 6, 128, 74, 2.5];
const x = (year: number) => LEFT + (year / YEARS) * WIDTH;
const y = (share: number) => TOP + (1 - Math.min(share, MOST) / MOST) * HEIGHT;
const LOOKS = [
  { stroke: 'stroke-success', bg: 'bg-success' },
  { stroke: 'stroke-glow', bg: 'bg-glow' },
  { stroke: 'stroke-secondary', bg: 'bg-secondary' },
  { stroke: 'stroke-error', bg: 'bg-error' },
];
const DASHES = [undefined, '4 1.5', '1.5 1.5', '6 1.5 1 1.5'];
const lines = computed(() =>
  names.map((name, i) => {
    const shares = (states ?? []).map((state) => state[i]! / states![0]![i]!);
    return {
      name,
      points: shares.map((share, k) => `${x(k / PER_YEAR).toFixed(1)},${y(share).toFixed(1)}`).join(' '),
      end: shares.at(-1),
    };
  }),
);
</script>

<template>
  <div class="flex flex-col gap-3 rounded-box bg-neutral p-3 text-neutral-content" data-theme="science-lab-dark">
    <svg viewBox="0 0 150 94" role="img" class="w-full" :aria-label="t('exercises.web.curves', { years: YEARS })">
      <rect :x="LEFT" :width="WIDTH" :y="y(band[1])" :height="y(band[0]) - y(band[1])" fill="currentColor" opacity="0.14" />
      <g v-for="mark in [0, 1, 2]" :key="mark">
        <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.5" />
        <text :x="LEFT - 1.5" :y="y(mark) + 1.6" font-size="4.4" text-anchor="end" fill="currentColor">
          {{ n(mark, { style: 'percent' }) }}
        </text>
      </g>
      <text v-for="year in [0, 4, 8, 12]" :key="year" :x="x(year)" y="87" font-size="4.4" text-anchor="middle" fill="currentColor">
        {{ year }}
      </text>
      <text :x="LEFT + WIDTH" y="93" font-size="4.4" text-anchor="end" fill="currentColor">{{ t('exercises.web.years') }}</text>
      <polyline
        v-for="(line, i) in lines"
        :key="i"
        :points="line.points"
        fill="none"
        :class="LOOKS[i]!.stroke"
        stroke-width="1.1"
        stroke-linejoin="round"
        :stroke-dasharray="DASHES[i]"
      />
    </svg>
    <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
      <li v-for="(line, i) in lines" :key="line.name" class="flex items-center gap-2">
        <span class="h-1 w-5 rounded-full" :class="LOOKS[i]!.bg" />{{ line.name }}
        <strong v-if="line.end !== undefined" class="tabular-nums">{{ n(line.end, { style: 'percent' }) }}</strong>
      </li>
    </ul>
    <p v-if="!states" class="text-sm">{{ t('exercises.web.before') }}</p>
  </div>
</template>
