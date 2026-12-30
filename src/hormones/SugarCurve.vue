<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { LIMITS } from './sugar';
import { SUGAR_COLORS } from './bodyScene';

/** The last two hours: sugar and insulin over the time, newest at the right. */
const { history } = defineProps<{ history: { sugar: number; insulin: number }[] }>();
const { t, n } = useI18n();

const [LEFT, TOP, WIDTH, HEIGHT] = [16, 5, 128, 52];
const [MOST_SUGAR, MOST_INSULIN] = [400, 80];
const y = (share: number) => TOP + (1 - Math.min(1, share)) * HEIGHT;
const line = (pick: (point: { sugar: number; insulin: number }) => number) =>
  history.map((point, i) => `${(LEFT + (i / Math.max(1, history.length - 1)) * WIDTH).toFixed(1)},${y(pick(point)).toFixed(1)}`).join(' ');
const sugar = computed(() => line(({ sugar: value }) => value / MOST_SUGAR));
const insulin = computed(() => line(({ insulin: value }) => value / MOST_INSULIN));
const marks = [LIMITS.low, LIMITS.high];
</script>

<template>
  <svg viewBox="0 0 150 72" role="img" class="w-full text-base-content" :aria-label="t('hormones.curve')">
    <g v-for="mark in marks" :key="mark">
      <line
        :x1="LEFT"
        :x2="LEFT + WIDTH"
        :y1="y(mark / MOST_SUGAR)"
        :y2="y(mark / MOST_SUGAR)"
        stroke="currentColor"
        stroke-width="0.3"
        stroke-dasharray="3 2"
        opacity="0.6"
      />
      <text :x="LEFT - 2" :y="y(mark / MOST_SUGAR) + 1.6" font-size="4.2" text-anchor="end" fill="currentColor">{{ n(mark) }}</text>
    </g>
    <polyline v-if="history.length > 1" :points="sugar" fill="none" :stroke="SUGAR_COLORS.sugar" stroke-width="1.4" />
    <polyline
      v-if="history.length > 1"
      :points="insulin"
      fill="none"
      :stroke="SUGAR_COLORS.insulin"
      stroke-width="1.2"
      stroke-dasharray="3 1.5"
    />
    <text :x="LEFT" :y="TOP + HEIGHT + 7" font-size="4.2" fill="currentColor">{{ t('hormones.twoHours') }}</text>
    <text :x="LEFT + WIDTH" :y="TOP + HEIGHT + 7" font-size="4.2" text-anchor="end" fill="currentColor">{{ t('hormones.now') }}</text>
    <g v-for="(id, i) in ['sugar', 'insulin'] as const" :key="id">
      <line
        :x1="LEFT + i * 58"
        :x2="LEFT + 8 + i * 58"
        y1="69"
        y2="69"
        :stroke="SUGAR_COLORS[id]"
        stroke-width="1.4"
        :stroke-dasharray="i ? '3 1.5' : undefined"
      />
      <text :x="LEFT + 10 + i * 58" y="70.5" font-size="4.2" fill="currentColor">{{ t(`hormones.${id}`) }}</text>
    </g>
  </svg>
</template>
