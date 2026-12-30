<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { dissolveScene } from './dissolveScene';
import { mixOf, MOST, type SubstanceId, SUBSTANCE_IDS } from './solubility';
import SolubilityCurve from './SolubilityCurve.vue';

const { t, n } = useI18n();
const state = reactive({ substance: 'salt' as SubstanceId, celsius: 20, grams: 45, water: true });
const substances = computed(() => SUBSTANCE_IDS.map((value) => ({ value, label: t(`solutions.substance.${value}.name`) })));
const mix = computed(() => mixOf(state.substance, state.celsius, state.grams));
const setup = dissolveScene(() => ({ ...state, dissolved: mix.value.dissolved }));
watch(
  () => state.substance,
  (substance, before) => (state.grams = (state.grams / MOST[before]) * MOST[substance]),
);
const weight = (grams: number) => `${n(grams, { maximumSignificantDigits: 3 })} g`;
</script>

<template>
  <div class="flex flex-col gap-5">
    <SlChoice v-model="state.substance" :label="t('solutions.substance.label')" :options="substances" />
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div class="flex flex-col gap-4">
        <SceneView class="h-[40dvh] min-h-64 rounded-box bg-chemistry lg:h-[50dvh]" :setup="setup" :label="t('solutions.dissolveScene')" />
        <SolubilityCurve :substance="state.substance" :celsius="state.celsius" :grams="state.grams" />
      </div>
      <div class="flex flex-col gap-5">
        <SlRange
          :key="state.substance"
          v-model="state.grams"
          :label="t('solutions.added')"
          :value-text="weight(state.grams)"
          :max="MOST[state.substance]"
          :step="MOST[state.substance] / 100"
        />
        <SlRange v-model="state.celsius" :label="t('solutions.temperature')" :value-text="`${n(state.celsius)} °C`" />
        <SlToggle v-model="state.water" :label="t('solutions.water')" />
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
          <dt>{{ t('solutions.dissolved') }}</dt>
          <dd class="text-right font-extrabold">{{ weight(mix.dissolved) }}</dd>
          <dt>{{ t('solutions.solid') }}</dt>
          <dd class="text-right font-extrabold">{{ weight(mix.solid) }}</dd>
        </dl>
        <p>{{ t(mix.solid > 0 ? 'solutions.full' : 'solutions.room') }}</p>
        <LevelText class="text-lg" :text="`solutions.substance.${state.substance}`" />
      </div>
    </div>
  </div>
</template>
