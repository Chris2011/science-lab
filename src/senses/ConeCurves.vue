<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { catches, colorOf, type ConeId, css, LAMPS, LIGHT, type Light } from './colour';
import { CELL_COLORS } from './retinaScene';

/** Which light each kind of cell catches, and the light that arrives now. */
const { light, cells } = defineProps<{ light: Light; cells: readonly (ConeId | 'rod')[] }>();
const { t, n } = useI18n();

const [LEFT, TOP, WIDTH, HEIGHT] = [4, 3, 142, 36];
const x = (length: number) => LEFT + ((length - LIGHT.min) / (LIGHT.max - LIGHT.min)) * WIDTH;
const y = (share: number) => TOP + (1 - share) * HEIGHT;
const lengths = Array.from({ length: 76 }, (_, i) => LIGHT.min + i * 4);
const lines = computed(() =>
  cells.map((id) => ({ id, points: lengths.map((length) => `${x(length).toFixed(1)},${y(catches(id, length)).toFixed(1)}`).join(' ') })),
);
const arriving = computed(() =>
  light.kind === 'single' ? [{ length: light.length, strength: 1 }] : LAMPS.map((length, i) => ({ length, strength: light.lamps[i]! })),
);
const DASHES: Record<ConeId | 'rod', string | undefined> = { long: undefined, middle: '4 1.5', short: '1.5 1.5', rod: '6 1.5 1 1.5' };
</script>

<template>
  <svg
    viewBox="0 0 150 54"
    role="img"
    class="w-full rounded-box bg-neutral text-neutral-content"
    data-theme="science-lab-dark"
    :aria-label="t('senses.curves')"
  >
    <rect
      v-for="length in lengths.slice(0, -1)"
      :key="length"
      :x="x(length)"
      :y="TOP + HEIGHT + 1"
      :width="WIDTH / 75 + 0.2"
      height="3"
      :fill="css(colorOf({ kind: 'single', length }))"
    />
    <line
      v-for="{ length, strength } in arriving"
      :key="length"
      :x1="x(length)"
      :x2="x(length)"
      :y1="y(strength)"
      :y2="y(0)"
      :stroke="css(colorOf({ kind: 'single', length }))"
      stroke-width="1.6"
    />
    <polyline
      v-for="{ id, points } in lines"
      :key="id"
      :points="points"
      fill="none"
      :style="{ stroke: CELL_COLORS[id] }"
      :stroke-dasharray="DASHES[id]"
      stroke-width="1"
    />
    <text
      v-for="mark in [400, 500, 600, 700]"
      :key="mark"
      :x="x(mark)"
      y="50"
      font-size="4.4"
      :text-anchor="mark === 400 ? 'start' : mark === 700 ? 'end' : 'middle'"
      fill="currentColor"
    >
      {{ n(mark) }} nm
    </text>
  </svg>
</template>
