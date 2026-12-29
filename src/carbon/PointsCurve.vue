<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { BOILING, LONGEST, MELTING } from './chains';

/** Boiling and melting point against the length of the chain; the dot is the chosen chain at the chosen temperature. */
const { count, celsius } = defineProps<{ count: number; celsius: number }>();
const { t, n } = useI18n();

const LEFT = 20;
const TOP = 4;
const WIDTH = 124;
const HEIGHT = 62;
const [LOW, HIGH] = [-200, 350];
const x = (carbons: number) => LEFT + ((carbons - 1) / (LONGEST - 1)) * WIDTH;
const y = (degrees: number) => TOP + ((HIGH - degrees) / (HIGH - LOW)) * HEIGHT;
const line = (values: readonly number[]) => values.map((value, i) => `${x(i + 1).toFixed(2)},${y(value).toFixed(2)}`).join(' ');
</script>

<template>
  <svg viewBox="0 0 150 80" role="img" class="w-full text-base-content" :aria-label="t('carbon.points')">
    <g v-for="mark in [-200, 0, 200]" :key="mark">
      <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
      <text :x="LEFT - 2" :y="y(mark) + 1.6" font-size="4.4" text-anchor="end" fill="currentColor">{{ n(mark) }} °C</text>
    </g>
    <text
      v-for="mark in [1, 5, 10, 15, 20]"
      :key="mark"
      :x="x(mark)"
      :y="TOP + HEIGHT + 7"
      font-size="4.4"
      text-anchor="middle"
      fill="currentColor"
    >
      {{ mark }}
    </text>
    <polyline :points="line(BOILING)" fill="none" class="stroke-error" stroke-width="1.1" stroke-linejoin="round" />
    <polyline
      :points="line(MELTING)"
      fill="none"
      class="stroke-primary"
      stroke-width="1.1"
      stroke-dasharray="2.5 1.2"
      stroke-linejoin="round"
    />
    <text :x="x(4)" :y="y(110)" font-size="4.6" text-anchor="end" fill="currentColor">
      {{ t('carbon.state.gas') }}
    </text>
    <text :x="x(13)" :y="y(100)" font-size="4.6" text-anchor="middle" fill="currentColor">
      {{ t('carbon.state.liquid') }}
    </text>
    <text :x="x(15)" :y="y(-110)" font-size="4.6" text-anchor="middle" fill="currentColor">
      {{ t('carbon.state.solid') }}
    </text>
    <circle :cx="x(count)" :cy="y(celsius)" r="2.6" class="fill-warning stroke-base-100" stroke-width="0.8" />
  </svg>
</template>
