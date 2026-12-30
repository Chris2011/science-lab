<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { DISH_COLORS } from './dishScene';
import { ROOM, SPAN } from './growth';

/** Living cells over the time, with the counts going by powers of ten. */
const { history } = defineProps<{ history: { time: number; alive: number; tough: number }[] }>();
const { t, n } = useI18n();

const [LEFT, TOP, WIDTH, HEIGHT] = [16, 6, 128, 50];
const TOPS = Math.log10(ROOM);
const x = (minutes: number) => LEFT + (minutes / SPAN.max) * WIDTH;
const y = (count: number) => TOP + (1 - Math.min(1, Math.log10(Math.max(1, count)) / TOPS)) * HEIGHT;
const line = (pick: (point: { alive: number; tough: number }) => number) =>
  history.map((point) => `${x(point.time).toFixed(1)},${y(pick(point)).toFixed(1)}`).join(' ');
const alive = computed(() => line(({ alive: value }) => value));
const tough = computed(() => line(({ tough: value }) => value));
</script>

<template>
  <svg viewBox="0 0 150 70" role="img" class="w-full text-base-content" :aria-label="t('microbes.curve')">
    <g v-for="power in [3, 6, 9]" :key="power">
      <line
        :x1="LEFT"
        :x2="LEFT + WIDTH"
        :y1="y(10 ** power)"
        :y2="y(10 ** power)"
        stroke="currentColor"
        stroke-width="0.25"
        opacity="0.5"
      />
      <text :x="LEFT - 2" :y="y(10 ** power) + 1.6" font-size="4.2" text-anchor="end" fill="currentColor">10^{{ power }}</text>
    </g>
    <polyline v-if="history.length > 1" :points="alive" fill="none" :stroke="DISH_COLORS.usual" stroke-width="1.4" />
    <polyline
      v-if="history.length > 1"
      :points="tough"
      fill="none"
      :stroke="DISH_COLORS.tough"
      stroke-width="1.2"
      stroke-dasharray="3 1.5"
    />
    <text :x="LEFT" :y="TOP + HEIGHT + 7" font-size="4.2" fill="currentColor">0</text>
    <text :x="LEFT + WIDTH" :y="TOP + HEIGHT + 7" font-size="4.2" text-anchor="end" fill="currentColor">
      {{ t('microbes.hours', { count: n(SPAN.max / 60) }) }}
    </text>
    <g v-for="(id, i) in ['alive', 'tough'] as const" :key="id">
      <line
        :x1="LEFT + i * 60"
        :x2="LEFT + 8 + i * 60"
        y1="67"
        y2="67"
        :stroke="i ? DISH_COLORS.tough : DISH_COLORS.usual"
        stroke-width="1.4"
        :stroke-dasharray="i ? '3 1.5' : undefined"
      />
      <text :x="LEFT + 10 + i * 60" y="68.5" font-size="4.2" fill="currentColor">{{ t(`microbes.${id}`) }}</text>
    </g>
  </svg>
</template>
