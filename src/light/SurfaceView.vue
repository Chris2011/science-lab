<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlButton, SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { cross, indexOf, limitAngle, type MaterialId, MATERIALS } from './optics';

/** A beam meets the border between two materials: part goes through and bends, part is thrown back. */
const { t, n } = useI18n();

const LONG = 80;
const state = reactive<{ from: MaterialId; to: MaterialId; angle: number }>({ from: 'air', to: 'water', angle: 50 });
const materials = computed(() => MATERIALS.map((value) => ({ value, label: t(`light.material.${value}`) })));
const indices = computed(() => ({ from: indexOf(state.from), to: indexOf(state.to) }));
const result = computed(() => cross(state.angle, indices.value.from, indices.value.to));
const limit = computed(() => limitAngle(indices.value.from, indices.value.to));

/** End of a beam from the middle; `side`: -1 left, 1 right; `down`: -1 above, 1 below the border. */
function end(angle: number, side: number, down: number, length = LONG) {
  const turn = (angle * Math.PI) / 180;
  return { x: side * Math.sin(turn) * length, y: down * Math.cos(turn) * length };
}
const beams = computed(() => {
  const { angle, reflected } = result.value;
  // the eye sees weak light stronger than it is, so the picture does too
  const all = [
    { id: 'in', to: end(state.angle, -1, -1), shown: 1, label: end(state.angle / 2, -1, -1, 24), angle: state.angle },
    { id: 'back', to: end(state.angle, 1, -1), shown: Math.sqrt(reflected), label: undefined, angle: state.angle },
  ];
  return angle === null
    ? all
    : [...all, { id: 'through', to: end(angle, 1, 1), shown: Math.sqrt(1 - reflected), label: end(angle / 2, 1, 1, 26), angle }];
});
const situation = computed(() => {
  const { from, to } = indices.value;
  if (from === to) {
    return 'same';
  }
  if (result.value.angle === null) {
    return 'total';
  }
  return state.angle === 0 ? 'straight' : from < to ? 'towards' : 'away';
});
const degrees = (value: number) => `${n(value, { maximumFractionDigits: 0 })}°`;
const facts = computed(() => [
  { id: 'through', value: result.value.angle === null ? '–' : degrees(result.value.angle) },
  { id: 'back', value: n(result.value.reflected, { style: 'percent', maximumFractionDigits: 1 }) },
  { id: 'limit', value: limit.value === null ? '–' : degrees(limit.value) },
]);
function swap() {
  [state.from, state.to] = [state.to, state.from];
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <svg
      viewBox="-70 -45 140 90"
      data-theme="science-lab-dark"
      class="w-full self-start rounded-box bg-neutral text-neutral-content"
      role="img"
      :aria-label="t('light.surface.scene', { result: t(`light.surface.${situation}.name`) })"
    >
      <rect x="-70" y="-45" width="140" height="45" class="fill-secondary" :opacity="(indices.from - 1) * 0.35" />
      <rect x="-70" y="0" width="140" height="45" class="fill-secondary" :opacity="(indices.to - 1) * 0.35" />
      <line x1="-70" x2="70" y1="0" y2="0" stroke="currentColor" stroke-width="0.4" />
      <line x1="0" x2="0" y1="-45" y2="45" stroke="currentColor" stroke-width="0.4" stroke-dasharray="2 2" opacity="0.7" />
      <g v-for="beam in beams" :key="beam.id">
        <line x1="0" y1="0" :x2="beam.to.x" :y2="beam.to.y" class="stroke-glow" stroke-width="1.8" :opacity="beam.shown" />
        <text
          v-if="beam.label"
          :x="beam.label.x"
          :y="beam.label.y + 2"
          font-size="6"
          font-weight="700"
          text-anchor="middle"
          fill="currentColor"
        >
          {{ degrees(beam.angle) }}
        </text>
      </g>
      <text x="-66" y="-4" font-size="6" fill="currentColor">{{ t(`light.material.${state.from}`) }}</text>
      <text x="-66" y="8" font-size="6" fill="currentColor">{{ t(`light.material.${state.to}`) }}</text>
    </svg>
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-end gap-3">
        <div v-for="side in ['from', 'to'] as const" :key="side" class="flex flex-col gap-1.5">
          <span class="text-sm" aria-hidden="true">{{ t(`light.surface.${side}`) }}</span>
          <SlSelect v-model="state[side]" :label="t(`light.surface.${side}`)" :options="materials" />
        </div>
        <SlButton @click="swap">{{ t('light.surface.swap') }}</SlButton>
      </div>
      <SlRange v-model="state.angle" :label="t('light.surface.angle')" :value-text="degrees(state.angle)" :min="0" :max="89" />
      <div class="flex min-h-48 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`light.surface.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`light.surface.${situation}`" />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t border-base-300 pt-4">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ t(`light.surface.fact.${fact.id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ fact.value }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
