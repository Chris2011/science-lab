<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlChoice, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { COLORS, indexOf, type MaterialId, type Point, trace, turnOf } from './optics';

/** White light through a prism, with the real numbers for six colours. */
const { t, n } = useI18n();

const CORNERS: Point[] = [
  [50, 98],
  [110, 98],
  [80, 98 - 30 * Math.sqrt(3)],
];
/** The beam always meets the middle of the left side. */
const TARGET: Point = [65, 98 - 15 * Math.sqrt(3)];
const state = reactive<{ material: Exclude<MaterialId, 'air'>; angle: number; exaggerate: boolean }>({
  material: 'glass',
  angle: 50,
  exaggerate: true,
});
const materials = computed(() => (['water', 'glass', 'diamond'] as const).map((value) => ({ value, label: t(`light.material.${value}`) })));

/** The real colours lie so close together that a small picture hides them; `factor` pulls them apart around yellow. */
function waysOf(factor: number) {
  // the left side is tilted by 60°, so light straight onto it runs 30° downwards
  const turn = ((30 - state.angle) * Math.PI) / 180;
  const direction: Point = [Math.cos(turn), Math.sin(turn)];
  const start: Point = [TARGET[0] - direction[0] * 90, TARGET[1] - direction[1] * 90];
  const yellow = indexOf(state.material);
  return COLORS.map(({ id, length, color }) => {
    const points = trace(start, direction, CORNERS, yellow + (indexOf(state.material, length) - yellow) * factor, 250);
    return { id, color, points };
  });
}
const real = computed(() => waysOf(1));
/** Pulled apart as far as every colour still takes the same sides of the prism as in reality. */
const ways = computed(() => {
  const factors = state.exaggerate ? [10, 6, 3] : [];
  const sameSides = (drawn: typeof real.value) => drawn.every(({ points }, i) => points.length === real.value[i]!.points.length);
  return factors.map(waysOf).find(sameSides) ?? real.value;
});
const start = computed(() => ways.value[0]!.points.slice(0, 2).join(' '));
/** Without a mirror inside, the light has four points: start, in, out, end. */
const mirrored = computed(() => real.value.some(({ points }) => points.length > 4));
const spread = computed(() => Math.abs(turnOf(real.value[0]!.points) - turnOf(real.value.at(-1)!.points)));
const situation = computed(() => (mirrored.value ? 'mirrored' : 'spread'));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <svg
      viewBox="0 0 200 120"
      data-theme="science-lab-dark"
      class="w-full self-start rounded-box bg-neutral text-neutral-content"
      role="img"
      :aria-label="t('light.prism.scene', { result: t(`light.prism.${situation}.name`) })"
    >
      <polygon :points="CORNERS.join(' ')" class="fill-secondary" fill-opacity="0.25" stroke="currentColor" stroke-width="0.6" />
      <polyline
        v-for="way in ways"
        :key="way.id"
        :points="way.points.slice(1).join(' ')"
        fill="none"
        :stroke="way.color"
        stroke-width="1"
        class="mix-blend-screen"
      />
      <polyline :points="start" fill="none" stroke="currentColor" stroke-width="1.6" />
    </svg>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.material" :label="t('light.prism.material')" :options="materials" />
      <SlRange v-model="state.angle" :label="t('light.surface.angle')" :value-text="`${state.angle}°`" :min="5" :max="85" />
      <SlToggle v-model="state.exaggerate" :label="t('light.prism.exaggerate')" />
      <div class="flex min-h-48 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`light.prism.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`light.prism.${situation}`" />
      </div>
      <p v-if="!mirrored" class="border-t border-base-300 pt-4">
        {{ t('light.prism.result', { angle: n(spread, { maximumFractionDigits: 1 }) }) }}
      </p>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <li v-for="one in COLORS" :key="one.id" class="flex items-center gap-2">
          <span class="size-3 rounded-full border border-base-content/40" :style="{ background: one.color }" />{{ one.length }} nm
        </li>
      </ul>
    </div>
  </div>
</template>
