<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { isTorn, kilosOn, type MetalId, METALS, MOST_LOAD, situationOf, slipOf, yieldsNow } from './bending';
import { ATOM_COLORS, latticeScene } from './latticeScene';

const { t, n } = useI18n();
const bar = reactive<{ metal: MetalId; peak: number }>({ metal: 'copper', peak: 0 });
const load = ref(0);
const metals = computed(() => (Object.keys(METALS) as MetalId[]).map((value) => ({ value, label: t(`metals.metal.${value}`) })));
const pull = (value: number) => {
  load.value = value;
  bar.peak = Math.max(bar.peak, value);
};
const setup = latticeScene(() => ({ bar, load: load.value }));
const situation = computed(() => situationOf(bar, load.value));
const mpa = (value: number) => `${n(Math.round(value))} MPa`;
const facts = computed(() => [
  { id: 'gives', value: mpa(yieldsNow(bar)) },
  { id: 'tears', value: mpa(METALS[bar.metal].tears) },
  { id: 'slipped', value: n(slipOf(bar), { style: 'percent' }) },
  { id: 'carries', value: `${n(Math.round(kilosOn(load.value)))} kg` },
]);
function reset(metal: MetalId = bar.metal) {
  bar.metal = metal;
  bar.peak = 0;
  load.value = 0;
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-chemistry lg:h-[54dvh]" :setup="setup" :label="t('metals.latticeScene')" />
    <div class="flex flex-col gap-5">
      <SlSelect
        :model-value="bar.metal"
        class="self-start"
        :label="t('metals.metal.label')"
        :options="metals"
        @update:model-value="reset($event as MetalId)"
      />
      <SlRange
        :model-value="load"
        :label="t('metals.load')"
        :value-text="mpa(load)"
        :max="MOST_LOAD"
        :step="5"
        :disabled="isTorn(bar)"
        @update:model-value="pull($event)"
      />
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" @click="load = 0">{{ t('metals.letGo') }}</SlButton>
        <SlButton size="sm" variant="ghost" @click="reset()">{{ t('metals.newBar') }}</SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <template v-for="{ id, value } in facts" :key="id">
          <dt>{{ t(`metals.${id}`) }}</dt>
          <dd class="text-right font-extrabold tabular-nums">{{ value }}</dd>
        </template>
      </dl>
      <p class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span v-for="id in ['metal', 'foreign'] as const" :key="id" class="flex items-center gap-2">
          <span class="size-3 rounded-full" :style="{ background: ATOM_COLORS[id] }" aria-hidden="true" />
          {{ t(`metals.atom.${id}`) }}
        </span>
      </p>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`metals.bend.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`metals.bend.${situation}`" />
      </div>
      <LevelText text="metals.bend.about" />
    </div>
  </div>
</template>
