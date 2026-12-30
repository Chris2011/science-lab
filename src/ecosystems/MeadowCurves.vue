<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { COLORS } from './animals';
import { BALANCE, type Meadow } from './meadow';

/** The last years, each kind compared to its balance (the thin line); `past` is sampled evenly, the newest last. */
const { past, room, years } = defineProps<{ past: Meadow[]; room: number; years: number }>();
const { t } = useI18n();

const [WIDTH, HEIGHT, MOST] = [146, 44, 4];
const KINDS = ['grass', 'hares', 'foxes'] as const;
const DASHES = { grass: undefined, hares: '4 1.5', foxes: '1.5 1.5' } as const;
const x = (i: number) => 2 + (i / (room - 1)) * WIDTH;
const y = (share: number) => 2 + (1 - Math.min(share, MOST) / MOST) * HEIGHT;
const lines = computed(() =>
  KINDS.map((kind) => ({
    kind,
    points: past.map((meadow, i) => `${x(i).toFixed(1)},${y(meadow[kind] / BALANCE[kind]).toFixed(1)}`).join(' '),
  })),
);
</script>

<template>
  <svg
    viewBox="0 0 150 56"
    role="img"
    class="w-full rounded-box bg-neutral text-neutral-content"
    data-theme="science-lab-dark"
    :aria-label="t('ecosystems.curves', { years })"
  >
    <line x1="2" :x2="2 + WIDTH" :y1="y(1)" :y2="y(1)" stroke="currentColor" stroke-width="0.3" opacity="0.6" />
    <polyline
      v-for="{ kind, points } in lines"
      :key="kind"
      :points="points"
      fill="none"
      :style="{ stroke: COLORS[kind] }"
      stroke-width="1.2"
      stroke-linejoin="round"
      :stroke-dasharray="DASHES[kind]"
    />
    <text x="3" y="53" font-size="4.4" fill="currentColor">{{ t('ecosystems.lastYears', { years }) }}</text>
    <text :x="WIDTH" y="53" font-size="4.4" text-anchor="end" fill="currentColor">{{ t('ecosystems.thinLine') }}</text>
  </svg>
</template>
