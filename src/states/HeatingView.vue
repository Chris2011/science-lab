<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { CORNERS, heated, MOST } from './heating';

const { t, n } = useI18n();
const energy = ref(200);
const now = computed(() => heated(energy.value));
/** A usual kettle, kW. */
const KETTLE = 2;
const minutes = computed(() => n(energy.value / KETTLE / 60, { maximumFractionDigits: 1 }));

const LEFT = 18;
const TOP = 6;
const WIDTH = 126;
const HEIGHT = 66;
const x = (kilojoules: number) => LEFT + (kilojoules / MOST) * WIDTH;
const y = (degrees: number) => TOP + (1 - (degrees + 20) / 140) * HEIGHT;
const line = CORNERS.map((corner) => `${x(corner.energy).toFixed(2)},${y(corner.temperature).toFixed(2)}`).join(' ');
</script>

<template>
  <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
    <svg viewBox="0 0 150 86" role="img" class="w-full text-base-content" :aria-label="t('states.heating.curve')">
      <g v-for="mark in [0, 50, 100]" :key="mark">
        <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
        <text :x="LEFT - 2" :y="y(mark) + 1.6" font-size="4.6" text-anchor="end" fill="currentColor">{{ mark }} °C</text>
      </g>
      <text
        v-for="mark in [0, 1000, 2000, 3000]"
        :key="mark"
        :x="x(mark)"
        :y="TOP + HEIGHT + 7"
        font-size="4.6"
        text-anchor="middle"
        fill="currentColor"
      >
        {{ n(mark) }} kJ
      </text>
      <polyline :points="line" fill="none" class="stroke-primary" stroke-width="1.1" stroke-linejoin="round" />
      <circle :cx="x(energy)" :cy="y(now.temperature)" r="2.6" class="fill-warning stroke-base-100" stroke-width="0.8" />
    </svg>
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="energy"
        :label="t('states.heating.energy')"
        :value-text="`${n(energy)} kJ`"
        :max="Math.floor(MOST / 10) * 10"
        :step="10"
      />
      <div>
        <p class="text-4xl font-extrabold tabular-nums">{{ n(now.temperature, { maximumFractionDigits: 0 }) }} °C</p>
        <p>{{ t('states.heating.kettle', { minutes }) }}</p>
      </div>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`states.heating.${now.step}.name`, { share: n(Math.round(now.share * 100)) }) }}</h2>
        <LevelText class="text-lg" :text="`states.heating.${now.step}`" />
      </div>
    </div>
  </div>
</template>
