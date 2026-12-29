<script setup lang="ts">
import { computed, useId } from 'vue';
import { useI18n } from 'vue-i18n';
import { DIAGRAMS, KELVIN, type SubstanceId } from './phases';

/** Temperature against pressure (each step upwards is ten times more); the dot is where the sliders stand. */
const { substance, celsius, pressure } = defineProps<{ substance: SubstanceId; celsius: number; pressure: number }>();
const { t, n } = useI18n();
const clip = useId();

const LEFT = 26;
const TOP = 4;
const WIDTH = 118;
const HEIGHT = 80;
/** Powers of ten of the pressure in Pa. */
const [LOW, HIGH] = [2, 8];
const diagram = computed(() => DIAGRAMS[substance]);
const x = (degrees: number) => {
  const [from, to] = diagram.value.range;
  return LEFT + ((degrees - from) / (to - from)) * WIDTH;
};
const y = (pascal: number) => TOP + (1 - (Math.log10(Math.max(pascal, 1)) - LOW) / (HIGH - LOW)) * HEIGHT;
const line = (from: number, to: number, pressureAt: (temperature: number) => number) =>
  Array.from({ length: 121 }, (_, i) => {
    const temperature = from + ((to - from) * i) / 120;
    return `${x(temperature - KELVIN).toFixed(2)},${y(pressureAt(temperature)).toFixed(2)}`;
  }).join(' ');
const lines = computed(() => {
  const { triple, critical, range, boiling, sublimation, melting } = diagram.value;
  return [
    line(range[0] + KELVIN, triple.temperature, sublimation),
    line(triple.temperature, critical.temperature, boiling),
    line(triple.temperature, substance === 'water' ? 255 : 240, melting),
  ];
});
const points = computed(() => (['triple', 'critical'] as const).map((id) => ({ id, ...diagram.value[id] })));
/** Where the names of the phases have room: °C and Pa. */
const NAMES = {
  water: { solid: [-32, 1e5], liquid: [120, 3e6], gas: [250, 2e3], supercritical: [420, 4.6e7] },
  carbonDioxide: { solid: [-95, 3e6], liquid: [-12, 2e7], gas: [10, 5e3], supercritical: [58, 3e7] },
} as const;
const marks = computed(() => (substance === 'water' ? [0, 100, 200, 300, 400] : [-100, -50, 0, 50]));
const UNITS = [
  { pascal: 1e2, text: 0.001 },
  { pascal: 1e4, text: 0.1 },
  { pascal: 1e6, text: 10 },
  { pascal: 1e8, text: 1000 },
];
</script>

<template>
  <svg viewBox="0 0 150 96" role="img" class="w-full text-base-content" :aria-label="t('states.diagram')">
    <clipPath :id="clip"><rect :x="LEFT" :y="TOP" :width="WIDTH" :height="HEIGHT" /></clipPath>
    <rect :x="LEFT" :y="TOP" :width="WIDTH" :height="HEIGHT" fill="none" stroke="currentColor" stroke-width="0.3" opacity="0.5" />
    <g v-for="unit in UNITS" :key="unit.pascal">
      <line
        :x1="LEFT"
        :x2="LEFT + WIDTH"
        :y1="y(unit.pascal)"
        :y2="y(unit.pascal)"
        stroke="currentColor"
        stroke-width="0.2"
        opacity="0.3"
      />
      <text :x="LEFT - 2" :y="y(unit.pascal) + 1.6" font-size="4.2" text-anchor="end" fill="currentColor">{{ n(unit.text) }} bar</text>
    </g>
    <text v-for="mark in marks" :key="mark" :x="x(mark)" :y="TOP + HEIGHT + 6.5" font-size="4.2" text-anchor="middle" fill="currentColor">
      {{ n(mark) }} °C
    </text>
    <g :clip-path="`url(#${clip})`" fill="none" class="stroke-primary" stroke-width="1">
      <polyline v-for="(one, i) in lines" :key="i" :points="one" stroke-linejoin="round" />
    </g>
    <text
      v-for="([degrees, pascal], phase) in NAMES[substance]"
      :key="phase"
      :x="phase === 'supercritical' ? LEFT + WIDTH - 1 : x(degrees)"
      :y="y(pascal)"
      font-size="4.6"
      :text-anchor="phase === 'supercritical' ? 'end' : 'middle'"
      fill="currentColor"
    >
      {{ t(`states.short.${phase}`) }}
    </text>
    <g v-for="point in points" :key="point.id">
      <circle :cx="x(point.temperature - KELVIN)" :cy="y(point.pressure)" r="1.3" fill="currentColor" />
      <text
        :x="point.id === 'critical' ? LEFT + WIDTH - 1 : x(point.temperature - KELVIN) + 2.5"
        :y="y(point.pressure) + (point.id === 'critical' ? 9 : 4.5)"
        :text-anchor="point.id === 'critical' ? 'end' : 'start'"
        font-size="3.8"
        fill="currentColor"
      >
        {{ t(`states.point.${point.id}`) }}
      </text>
    </g>
    <circle :cx="x(celsius)" :cy="y(pressure)" r="2.6" class="fill-warning stroke-base-100" stroke-width="0.8" />
  </svg>
</template>
