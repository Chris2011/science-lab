<script setup lang="ts">
import { computed } from 'vue';
import { GAS_COLORS } from '@/equilibrium/flask';
import { seededRandom } from '@/shared/random';
import { type Counts, RANGE } from './shift';

/** A flask with a piston from the side. `room`: share of the full length, 0–1. */
const { counts, room, label } = defineProps<{ counts: Counts; room: number; label: string }>();

const [LEFT, TOP, LENGTH, HEIGHT, EDGE] = [6, 6, 130, 58, 3];
const random = seededRandom(5);
/** A fixed place for each particle, so that the picture does not jump. */
const PLACES = Array.from({ length: RANGE.halves[1] }, () => ({ x: random(), y: random(), turn: random() * 180 }));
const end = computed(() => LEFT + LENGTH * room);
const placed = computed(() =>
  PLACES.slice(0, counts.singles + counts.pairs).map(({ x, y, turn }, i) => ({
    pair: i < counts.pairs,
    transform: `translate(${LEFT + EDGE + x * (LENGTH * room - 2 * EDGE)} ${TOP + EDGE + y * (HEIGHT - 2 * EDGE)}) rotate(${turn})`,
  })),
);
</script>

<template>
  <svg
    viewBox="0 0 150 70"
    role="img"
    data-theme="science-lab-dark"
    class="w-full rounded-box bg-neutral text-neutral-content"
    :aria-label="label"
  >
    <rect
      :x="LEFT"
      :y="TOP"
      :width="end - LEFT"
      :height="HEIGHT"
      :fill="GAS_COLORS.single"
      :opacity="Math.min(0.5, (counts.singles / room) * 0.004)"
    />
    <g v-for="({ pair, transform }, i) in placed" :key="i" :transform="transform">
      <template v-if="pair">
        <circle cx="-1" r="1.3" :fill="GAS_COLORS.pair" />
        <circle cx="1" r="1.3" :fill="GAS_COLORS.pair" />
      </template>
      <circle v-else r="1.3" :fill="GAS_COLORS.single" />
    </g>
    <path
      :d="`M${LEFT + LENGTH + 4},${TOP} H${LEFT} V${TOP + HEIGHT} H${LEFT + LENGTH + 4}`"
      fill="none"
      stroke="currentColor"
      stroke-width="1"
    />
    <path
      :d="`M${end + 1},${TOP + 1} V${TOP + HEIGHT - 1} M${end + 1},${TOP + HEIGHT / 2} H150`"
      stroke="currentColor"
      stroke-width="2.4"
    />
  </svg>
</template>
