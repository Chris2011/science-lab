<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { heatAt, ORES, stageAt } from './furnace';
import { furnaceScene } from './furnaceScene';

const { t, n } = useI18n();
const slider = ref(0);
const way = computed(() => slider.value / 100);
const setup = furnaceScene(() => ({ way: way.value }));
const stage = computed(() => stageAt(way.value));
const ore = computed(() => ORES[stage.value]);
// `formula` is set with its numbers low; the others are plain text
const facts = computed(() => [
  { id: 'heat', value: `${n(Math.round(heatAt(way.value) / 10) * 10)} °C` },
  { id: 'ore', value: ore.value.formula, formula: true },
  { id: 'oxygen', value: n(ore.value.oxygen) },
]);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-chemistry lg:h-[60dvh]" :setup="setup" :label="t('metals.furnaceScene')" />
    <div class="flex flex-col gap-5">
      <SlRange v-model="slider" :label="t('metals.way')" :value-text="n(way, { style: 'percent' })" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <template v-for="{ id, value, formula } in facts" :key="id">
          <dt>{{ t(`metals.${id}`) }}</dt>
          <dd class="text-right font-extrabold tabular-nums">
            <ChemicalFormula v-if="formula" :formula="value" />
            <template v-else>{{ value }}</template>
          </dd>
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`metals.stage.${stage}.name`) }}</h2>
        <LevelText class="text-lg" :text="`metals.stage.${stage}`" />
      </div>
      <LevelText text="metals.stage.about" />
    </div>
  </div>
</template>
