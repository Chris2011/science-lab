<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { DAYS, levelOf, type Moment } from './infection';

/** Viruses (each step upwards is ten times more) and antibodies over the days. */
const { moments, day } = defineProps<{ moments: Moment[]; day: number }>();
const { t, n } = useI18n();

const LEFT = 6;
const TOP = 12;
const WIDTH = 138;
const HEIGHT = 46;
const MOST_ANTIBODIES = 3;
const x = (days: number) => LEFT + (days / DAYS) * WIDTH;
const y = (level: number) => TOP + (1 - level) * HEIGHT;
const line = (levelAt: (moment: Moment) => number) =>
  moments
    .filter((_, i) => i % 6 === 0)
    .map((moment, i, all) => `${x((i / (all.length - 1)) * DAYS).toFixed(2)},${y(levelAt(moment)).toFixed(2)}`)
    .join(' ');
const viruses = computed(() => line(({ viruses: count }) => levelOf(count)));
const antibodies = computed(() => line(({ antibodies: amount }) => Math.min(1, amount / MOST_ANTIBODIES)));
</script>

<template>
  <svg viewBox="0 0 150 72" role="img" class="w-full text-base-content" :aria-label="t('immunity.curve')">
    <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(0)" :y2="y(0)" stroke="currentColor" stroke-width="0.3" opacity="0.5" />
    <text v-for="mark in [0, 7, 14, 21]" :key="mark" :x="x(mark)" :y="y(0) + 7" font-size="4.6" text-anchor="middle" fill="currentColor">
      {{ n(mark) }}
    </text>
    <text :x="x(10.5)" :y="y(0) + 7" font-size="4.6" text-anchor="middle" fill="currentColor">{{ t('immunity.days') }}</text>
    <polyline :points="viruses" fill="none" class="stroke-error" stroke-width="1.2" stroke-linejoin="round" />
    <polyline
      :points="antibodies"
      fill="none"
      class="stroke-warning"
      stroke-width="1.2"
      stroke-dasharray="2.5 1.2"
      stroke-linejoin="round"
    />
    <line :x1="x(day)" :x2="x(day)" :y1="TOP" :y2="y(0)" stroke="currentColor" stroke-width="0.6" />
    <g v-for="(part, i) in ['viruses', 'antibodies'] as const" :key="part">
      <line
        :x1="LEFT + i * 60"
        :x2="LEFT + 9 + i * 60"
        y1="4"
        y2="4"
        :class="part === 'viruses' ? 'stroke-error' : 'stroke-warning'"
        :stroke-dasharray="part === 'viruses' ? undefined : '2.5 1.2'"
        stroke-width="1.2"
      />
      <text :x="LEFT + 12 + i * 60" y="5.6" font-size="4.6" fill="currentColor">{{ t(`immunity.${part}`) }}</text>
    </g>
  </svg>
</template>
