<script setup lang="ts">
import { computed } from 'vue';
import { FLAME, HEAT, type ZoneId, zoneAt } from './candle';
import { ZONE_COLORS } from './flameScene';

/** The flame cut open: every spot is coloured by its zone, and the spot the finger points at is named. */
const { picked, label } = defineProps<{ picked: ZoneId; label: string }>();
const emit = defineEmits<{ pick: [ZoneId] }>();

const [MIDDLE, FLOOR, SCALE] = [75, 78, 18];
/** A grid of small squares, each coloured by the zone it falls into. */
const CELLS = 26;
const cells = computed(() =>
  Array.from({ length: CELLS * CELLS }, (_, i) => {
    const [column, row] = [i % CELLS, Math.floor(i / CELLS)];
    const out = ((column + 0.5) / CELLS - 0.5) * 2 * FLAME.width * 1.4;
    const up = (1 - (row + 0.5) / CELLS) * FLAME.height * 1.15;
    const zone = zoneAt(up, Math.abs(out));
    const shown = zone !== 'veil' || Math.abs(out) < FLAME.width * 1.25;
    return { i, zone, shown, x: MIDDLE + out * SCALE, y: FLOOR - up * SCALE };
  }),
);
const size = (FLAME.width * 2.8 * SCALE) / CELLS + 0.6;
</script>

<template>
  <svg viewBox="0 0 150 92" role="img" class="w-full rounded-box bg-neutral" data-theme="science-lab-dark" :aria-label="label">
    <rect :x="MIDDLE - 9" :y="FLOOR" width="18" height="14" fill="#f2e4c8" />
    <template v-for="cell in cells" :key="cell.i">
      <rect
        v-if="cell.shown"
        :x="cell.x - size / 2"
        :y="cell.y - size / 2"
        :width="size"
        :height="size"
        :fill="ZONE_COLORS[cell.zone]"
        :opacity="cell.zone === picked ? 1 : 0.42"
        @click="emit('pick', cell.zone)"
      />
    </template>
    <text :x="8" y="14" font-size="6" font-weight="700" fill="#ffffff">{{ $t(`fire.zone.${picked}.name`) }}</text>
    <text :x="8" y="23" font-size="5.4" fill="#ffffff">{{ $n(HEAT[picked]) }} °C</text>
  </svg>
</template>
