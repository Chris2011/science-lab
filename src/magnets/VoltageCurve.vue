<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { type Generator, peakOf, voltageAt } from './magnets';

/** The voltage of the last `seconds`; the newest value is at the right edge. */
const { generator, phase, seconds } = defineProps<{ generator: Generator; phase: number; seconds: number }>();
const { t, n } = useI18n();

const LEFT = 16;
const TOP = 4;
const WIDTH = 130;
const HEIGHT = 46;
const peak = computed(() => peakOf(generator));
/** The next scale that fits, so the height can be compared while the slider moves. */
const most = computed(() => [1, 3, 10, 30, 100].find((limit) => peak.value <= limit) ?? 300);
const y = (voltage: number) => TOP + (1 - voltage / most.value) * (HEIGHT / 2);
const line = computed(() =>
  Array.from({ length: 401 }, (_, i) => {
    const ago = (1 - i / 400) * seconds;
    const voltage = voltageAt(generator, phase - ago * 2 * Math.PI * generator.frequency);
    return `${(LEFT + (i / 400) * WIDTH).toFixed(2)},${y(voltage).toFixed(2)}`;
  }).join(' '),
);
</script>

<template>
  <svg
    viewBox="0 0 150 60"
    role="img"
    class="w-full text-base-content"
    :aria-label="t('magnets.induction.curve', { peak: n(peak, { maximumSignificantDigits: 2 }) })"
  >
    <g v-for="mark in [most, 0, -most]" :key="mark">
      <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
      <text :x="LEFT - 2" :y="y(mark) + 1.7" font-size="4.6" text-anchor="end" fill="currentColor">{{ n(mark) }} V</text>
    </g>
    <text :x="LEFT" y="58" font-size="4.6" fill="currentColor">
      {{ t('magnets.induction.ago', { time: n(seconds * 1000, { maximumFractionDigits: 0 }) }) }}
    </text>
    <text :x="LEFT + WIDTH" y="58" font-size="4.6" text-anchor="end" fill="currentColor">{{ t('magnets.induction.now') }}</text>
    <polyline :points="line" fill="none" class="stroke-primary" stroke-width="1" stroke-linejoin="round" />
  </svg>
</template>
