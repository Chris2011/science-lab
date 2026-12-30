<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { Flows, Mode } from './engine';

/** Where the heat goes: a wide stream from the hot side splits into work and the stream to the cold side. A heat pump runs the other way. */
const { flows, mode, hot, cold } = defineProps<{ flows: Flows | null; mode: Mode; hot: number; cold: number }>();
const { t, n } = useI18n();

const [TOP, BOTTOM, LEFT, WIDE] = [12, 76, 28, 34];
/** The widest stream, in units of the picture. */
const FULL = 26;
const widthOf = (joules: number) => Math.max(0.6, (joules / 100) * FULL);
const parts = computed(() => {
  if (!flows) {
    return null;
  }
  const [hotWide, coldWide, workWide] = [widthOf(flows.hot), widthOf(flows.cold), widthOf(flows.work)];
  return {
    hot: `M${LEFT},${TOP} h${hotWide} L${LEFT + WIDE + coldWide},${BOTTOM} H${LEFT + WIDE} Z`,
    work: `M${LEFT + widthOf(flows.hot)},${TOP} h0.1 L${LEFT + WIDE + coldWide + 0.1},${BOTTOM} h${workWide} L${LEFT + hotWide},${TOP} Z`,
    cold: `M${LEFT + WIDE},${BOTTOM} h${coldWide} L${LEFT + WIDE + coldWide},${BOTTOM}`,
    coldWide,
    hotWide,
    workWide,
  };
});
const degrees = (value: number) => `${n(value)} °C`;
</script>

<template>
  <svg viewBox="0 0 150 92" role="img" class="w-full text-base-content" :aria-label="t('heat.flowPicture')">
    <template v-if="parts">
      <path :d="parts.hot" class="fill-warning" opacity="0.85" />
      <path
        :d="`M${LEFT + parts.hotWide},${TOP} L${LEFT + WIDE + parts.coldWide},${BOTTOM} h${parts.workWide} L${LEFT + parts.hotWide + parts.workWide},${TOP} Z`"
        class="fill-success"
        opacity="0.85"
      />
    </template>
    <g font-size="5" fill="currentColor">
      <text :x="LEFT" :y="TOP - 3">{{ t(`heat.side.${mode === 'engine' ? 'hot' : 'inside'}`, { heat: degrees(hot) }) }}</text>
      <text :x="LEFT + WIDE" :y="BOTTOM + 8">{{ t(`heat.side.${mode === 'engine' ? 'cold' : 'outside'}`, { heat: degrees(cold) }) }}</text>
      <text v-if="parts" :x="LEFT + 74" :y="(TOP + BOTTOM) / 2" text-anchor="start">{{ t('heat.work') }}</text>
      <text v-else :x="75" :y="(TOP + BOTTOM) / 2" text-anchor="middle">{{ t('heat.noDifference') }}</text>
    </g>
    <path :d="`M${LEFT - 6},${TOP} H142`" class="stroke-warning" stroke-width="1" />
    <path :d="`M${LEFT - 6},${BOTTOM} H142`" class="stroke-info" stroke-width="1" />
  </svg>
</template>
