<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { type Moment, PULSE, SPAN, START } from './signal';

/** Above the voltage across the membrane, below how far its gates are open, on the same time axis. */
const { moments, second } = defineProps<{ moments: Moment[]; second?: number }>();
const { t, n } = useI18n();

const LEFT = 18;
const WIDTH = 122;
const VOLTS = { top: 6, height: 56, from: -90, to: 60 };
const GATES = { top: 76, height: 26, from: 0, to: 40 };
type Panel = typeof VOLTS;
const x = (time: number) => LEFT + (time / SPAN) * WIDTH;
const y = ({ top, height, from, to }: Panel, value: number) => top + ((to - value) / (to - from)) * height;
const line = (panel: Panel, valueOf: (moment: Moment) => number) =>
  moments.map((moment) => `${x(moment.time).toFixed(2)},${y(panel, valueOf(moment)).toFixed(2)}`).join(' ');
const voltage = computed(() => line(VOLTS, (moment) => moment.voltage));
const sodium = computed(() => line(GATES, (moment) => moment.sodium));
const potassium = computed(() => line(GATES, (moment) => moment.potassium));
const highest = computed(() => Math.max(...moments.map((moment) => moment.voltage)));
const stimuli = computed(() => (second === undefined ? [START] : [START, START + second]));
</script>

<template>
  <svg
    viewBox="0 0 150 116"
    role="img"
    class="w-full text-base-content"
    :aria-label="t('nerves.signal.curve', { peak: n(Math.round(highest)) })"
  >
    <rect
      v-for="start in stimuli"
      :key="start"
      :x="x(start)"
      :y="VOLTS.top"
      :width="x(PULSE) - LEFT"
      :height="VOLTS.height"
      fill="currentColor"
      opacity="0.15"
    />
    <g v-for="mark in [-65, 0, 50]" :key="mark">
      <line
        :x1="LEFT"
        :x2="LEFT + WIDTH"
        :y1="y(VOLTS, mark)"
        :y2="y(VOLTS, mark)"
        stroke="currentColor"
        stroke-width="0.3"
        opacity="0.4"
      />
      <text :x="LEFT - 2" :y="y(VOLTS, mark) + 1.7" font-size="4.6" text-anchor="end" fill="currentColor">{{ n(mark) }}</text>
    </g>
    <text x="1" :y="VOLTS.top + 1" font-size="4.6" fill="currentColor">mV</text>
    <polyline :points="voltage" fill="none" class="stroke-primary" stroke-width="1.1" stroke-linejoin="round" />

    <text :x="LEFT" :y="GATES.top - 4" font-size="4.6" fill="currentColor">{{ t('nerves.signal.gates') }}</text>
    <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(GATES, 0)" :y2="y(GATES, 0)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
    <polyline :points="sodium" fill="none" class="stroke-warning" stroke-width="1.1" stroke-linejoin="round" />
    <polyline :points="potassium" fill="none" class="stroke-accent" stroke-width="1.1" stroke-dasharray="2.5 1.2" stroke-linejoin="round" />
    <g v-for="(ion, i) in ['sodium', 'potassium'] as const" :key="ion">
      <line
        x1="96"
        x2="104"
        :y1="GATES.top + 2 + i * 7"
        :y2="GATES.top + 2 + i * 7"
        :class="ion === 'sodium' ? 'stroke-warning' : 'stroke-accent'"
        :stroke-dasharray="ion === 'sodium' ? undefined : '2.5 1.2'"
        stroke-width="1.1"
      />
      <text x="107" :y="GATES.top + 3.6 + i * 7" font-size="4.6" fill="currentColor">{{ t(`nerves.part.${ion}`) }}</text>
    </g>
    <text
      v-for="time in [0, 10, 20, 30]"
      :key="time"
      :x="x(time)"
      :y="GATES.top + GATES.height + 7"
      font-size="4.6"
      text-anchor="middle"
      fill="currentColor"
    >
      {{ time }} ms
    </text>
  </svg>
</template>
