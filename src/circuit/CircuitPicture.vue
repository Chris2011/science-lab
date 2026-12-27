<script setup lang="ts">
import { usePreferredReducedMotion, useRafFn } from '@vueuse/core';
import { computed, ref } from 'vue';
import { type Corner, pointAlong, type Solution, type Wiring } from './circuit';

const { solution, wiring, label } = defineProps<{ solution: Solution; wiring: Wiring; label: string }>();

/** Battery on the left, plus on top. Electrons leave at minus (below) and come back at plus. */
const LAMPS: Record<Wiring, [Corner, Corner]> = {
  series: [
    [140, 62],
    [140, 28],
  ],
  parallel: [
    [90, 45],
    [140, 45],
  ],
};
const loop = (right: number): Corner[] => [
  [20, 51],
  [20, 80],
  [right, 80],
  [right, 10],
  [20, 10],
  [20, 39],
];
const loops = computed(() => (wiring === 'series' ? [loop(140)] : [loop(90), loop(140)]));

/** One dot every 9 units; they move faster the more current flows. */
const SPACING = 9;
const PACE = 26;
const travelled = ref([0, 0]);
const reduced = usePreferredReducedMotion();
useRafFn(({ delta }) => {
  if (reduced.value === 'reduce') {
    return;
  }
  const seconds = Math.min(delta, 100) / 1000;
  travelled.value = travelled.value.map((way, i) => (way + solution.lamps[i]!.current * PACE * seconds) % SPACING);
});
const lengthOf = (corners: Corner[]) =>
  corners.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - corners[i]![0], y - corners[i]![1]), 0);
const electrons = computed(() =>
  loops.value.flatMap((corners, i) => {
    const length = lengthOf(corners);
    return Array.from({ length: Math.floor(length / SPACING) }, (_, k) => {
      const [x, y] = pointAlong(corners, (k * SPACING + travelled.value[i]!) / length);
      return { id: `${i}-${k}`, x, y };
    });
  }),
);

const FULL_POWER = 12;
const lamps = computed(() =>
  solution.lamps.map(({ power }, i) => ({ at: LAMPS[wiring][i]!, glow: Math.min(1, Math.sqrt(power / FULL_POWER)) })),
);
</script>

<template>
  <svg viewBox="0 0 170 90" role="img" :aria-label="label" class="w-full rounded-box bg-physics text-neutral-content">
    <g opacity="0.45">
      <polyline
        v-for="(corners, i) in loops"
        :key="i"
        :points="corners.join(' ')"
        fill="none"
        stroke="black"
        stroke-width="4"
        stroke-linejoin="round"
      />
    </g>
    <circle v-for="electron in electrons" :key="electron.id" :cx="electron.x" :cy="electron.y" r="1.2" class="fill-glow" />
    <g fill="currentColor">
      <rect x="10" y="39" width="20" height="1.6" />
      <rect x="14.5" y="48.6" width="11" height="2.6" />
      <text x="33" y="42.5" font-size="7" font-weight="700">+</text>
      <text x="33" y="53" font-size="7" font-weight="700">−</text>
    </g>
    <g v-for="(lamp, i) in lamps" :key="i" :transform="`translate(${lamp.at.join(' ')})`">
      <circle :r="9 + lamp.glow * 13" class="fill-glow" :fill-opacity="lamp.glow * 0.35" />
      <circle r="8" fill="black" fill-opacity="0.75" />
      <circle r="8" class="fill-glow" :fill-opacity="lamp.glow" stroke="currentColor" stroke-width="1" />
      <text x="13" y="2.5" font-size="7" font-weight="700" fill="currentColor">{{ i + 1 }}</text>
    </g>
  </svg>
</template>
