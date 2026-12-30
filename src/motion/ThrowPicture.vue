<script setup lang="ts">
import { computed } from 'vue';
import type { Flight, Point } from './throwing';

/** The current flight up to `step`, with the finished ones behind it, all at the same scale. */
const { flight, step, earlier, goal, label } = defineProps<{
  flight: Flight;
  step: number;
  earlier: Flight[];
  /** A place on the ground to hit, and perhaps a wall on the way. */
  goal?: { distance: number; reach: number; wall?: { x: number; height: number } };
  label: string;
}>();

const WIDTH = 160;
const HEIGHT = 80;
const GROUND = 8;
const scale = computed(() => {
  const all = [flight, ...earlier];
  const farthest = Math.max(10, goal ? goal.distance * 1.1 : 0, ...all.map((f) => f.distance));
  const highest = Math.max(5, (goal?.wall?.height ?? 0) * 1.2, ...all.map((f) => f.height));
  return Math.min((WIDTH - 14) / farthest, (HEIGHT - GROUND - 8) / highest);
});
const place = ({ x, y }: Point) => ({ x: 6 + x * scale.value, y: HEIGHT - GROUND - 1.6 - y * scale.value });

/** A few hundred points are enough for a smooth line, however long the flight is. */
function lineOf(points: Point[]) {
  const every = Math.max(1, Math.floor(points.length / 300));
  return points
    .filter((_, i) => i % every === 0 || i === points.length - 1)
    .map(place)
    .map(({ x, y }) => `${x},${y}`)
    .join(' ');
}
const ball = computed(() => place(flight.points[Math.min(step, flight.points.length - 1)]!));

/** Marks on the ground at round distances: 1, 2, 5, 10, 20 … m apart. */
const marks = computed(() => {
  const visible = (WIDTH - 14) / scale.value;
  const power = 10 ** Math.floor(Math.log10(visible / 4));
  const gap = [1, 2, 5, 10].map((n) => n * power).find((n) => visible / n <= 6) ?? visible;
  return Array.from({ length: Math.floor(visible / gap) + 1 }, (_, i) => ({ meters: i * gap, x: 6 + i * gap * scale.value }));
});
</script>

<template>
  <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" :aria-label="label" class="w-full rounded-box bg-physics text-neutral-content">
    <rect :y="HEIGHT - GROUND" :width="WIDTH" :height="GROUND" fill="black" fill-opacity="0.3" />
    <g v-for="mark in marks" :key="mark.meters" fill="currentColor">
      <rect :x="mark.x - 0.15" :y="HEIGHT - GROUND" width="0.3" height="1.5" />
      <text :x="mark.x" :y="HEIGHT - 2.4" font-size="3.6" text-anchor="middle">{{ mark.meters }} m</text>
    </g>
    <template v-if="goal">
      <rect
        :x="6 + (goal.distance - goal.reach) * scale"
        :y="HEIGHT - GROUND - 0.8"
        :width="2 * goal.reach * scale"
        height="1.6"
        class="fill-success"
      />
      <path :d="`M${6 + goal.distance * scale} ${HEIGHT - GROUND}v-8l5 2-5 2`" class="fill-success stroke-success" stroke-width="0.5" />
      <rect
        v-if="goal.wall"
        :x="6 + goal.wall.x * scale - 0.7"
        :y="HEIGHT - GROUND - goal.wall.height * scale"
        width="1.4"
        :height="goal.wall.height * scale"
        class="fill-error"
      />
    </template>
    <polyline
      v-for="(old, i) in earlier"
      :key="i"
      :points="lineOf(old.points)"
      fill="none"
      stroke="currentColor"
      stroke-opacity="0.45"
      stroke-width="0.5"
      stroke-dasharray="1.5 1.5"
    />
    <polyline :points="lineOf(flight.points.slice(0, step + 1))" fill="none" stroke="currentColor" stroke-width="0.8" />
    <circle :cx="ball.x" :cy="ball.y" r="1.7" class="fill-glow" />
  </svg>
</template>
