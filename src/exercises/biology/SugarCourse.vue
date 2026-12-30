<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SUGAR_COLORS } from '@/hormones/bodyScene';
import { LIMITS } from '@/hormones/sugar';

/** The sugar over the watched time; `null` until it has been checked. The last `judged` minutes are the ones that count. */
const { course, watch, judged, label } = defineProps<{ course: number[] | null; watch: number; judged: number; label: string }>();
const { t, n } = useI18n();

const [LEFT, TOP, WIDTH, HEIGHT] = [18, 6, 126, 54];
const MOST = 400;
const y = (sugar: number) => TOP + (1 - Math.min(1, sugar / MOST)) * HEIGHT;
const x = (share: number) => LEFT + share * WIDTH;
const line = computed(() => course?.map((sugar, i) => `${x(i / (course.length - 1)).toFixed(1)},${y(sugar).toFixed(1)}`).join(' '));
const band = { top: y(LIMITS.high), bottom: y(LIMITS.low) };
const from = computed(() => x(1 - judged / watch));
</script>

<template>
  <svg
    viewBox="0 0 150 74"
    role="img"
    class="w-full rounded-box bg-neutral text-neutral-content"
    data-theme="science-lab-dark"
    :aria-label="label"
  >
    <rect :x="from" :y="TOP" :width="LEFT + WIDTH - from" :height="HEIGHT" fill="currentColor" opacity="0.12" />
    <rect :x="LEFT" :y="band.top" :width="WIDTH" :height="band.bottom - band.top" class="fill-success" opacity="0.25" />
    <g v-for="mark in [LIMITS.low, LIMITS.high]" :key="mark">
      <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.7" />
      <text :x="LEFT - 2" :y="y(mark) + 1.6" font-size="4.2" text-anchor="end" fill="currentColor">{{ n(mark) }}</text>
    </g>
    <polyline v-if="line" :points="line" fill="none" :stroke="SUGAR_COLORS.sugar" stroke-width="1.4" />
    <text v-else :x="LEFT + WIDTH / 2" :y="TOP + HEIGHT / 2" font-size="5" text-anchor="middle" fill="currentColor">
      {{ t('exercises.dose.dark') }}
    </text>
    <text :x="LEFT" :y="TOP + HEIGHT + 7" font-size="4.2" fill="currentColor">{{ t('exercises.dose.shot') }}</text>
    <text :x="LEFT + WIDTH" :y="TOP + HEIGHT + 7" font-size="4.2" text-anchor="end" fill="currentColor">
      {{ t('exercises.dose.hours', { count: n(watch / 60) }) }}
    </text>
  </svg>
</template>
