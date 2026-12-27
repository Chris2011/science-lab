<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import AcidCurve from './AcidCurve.vue';
import { ACID_ML, type AcidId, type IndicatorId, INDICATORS, phAfter } from './acids';
import { beakerScene } from './beakerScene';
import IndicatorChoice from './IndicatorChoice.vue';

/** Drip base into an acid until it is used up, and past it. */
const MOST = 40;
const { t, n } = useI18n();
const state = reactive<{ acid: AcidId; base: number; indicator: IndicatorId }>({
  acid: 'hydrochloric',
  base: 0,
  indicator: 'phenolphthalein',
});
const ph = computed(() => phAfter(state.acid, state.base));
const setup = beakerScene({
  get ph() {
    return ph.value;
  },
  get indicator() {
    return state.indicator;
  },
  get level() {
    return ((ACID_ML + state.base) / (ACID_ML + MOST)) * 0.88;
  },
});
const acids = computed(() => (['hydrochloric', 'acetic'] as const).map((value) => ({ value, label: t(`acids.mix.${value}`) })));
const phase = computed(() => {
  if (state.base === ACID_ML) {
    return state.acid === 'acetic' ? 'weakEnd' : 'strongEnd';
  }
  if (state.base > ACID_ML) {
    return 'over';
  }
  return state.acid === 'acetic' && state.base > 0 ? 'buffer' : 'start';
});
const phText = computed(() => n(ph.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
const add = (ml: number) => (state.base = Math.min(MOST, Math.round((state.base + ml) * 10) / 10));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[36dvh] min-h-64 rounded-box bg-chemistry lg:h-[44dvh]"
        :setup="setup"
        :label="t('acids.mix.scene', { base: state.base, ph: phText })"
      />
      <IndicatorChoice v-model="state.indicator" />
      <AcidCurve :acid="state.acid" :base="state.base" :most="MOST" :indicator="INDICATORS[state.indicator]" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.acid" :label="t('acids.mix.acid')" :options="acids" />
      <SlRange v-model="state.base" :label="t('acids.mix.base')" :value-text="`${n(state.base)} ml`" :min="0" :max="MOST" :step="0.1" />
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" @click="add(0.1)">{{ t('acids.mix.drops') }}</SlButton>
        <SlButton size="sm" @click="add(5)">{{ t('acids.mix.splash') }}</SlButton>
        <SlButton size="sm" variant="ghost" @click="state.base = 0">{{ t('acids.mix.again') }}</SlButton>
      </div>
      <p class="text-4xl font-extrabold tabular-nums">pH {{ phText }}</p>
      <div class="flex min-h-48 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`acids.mix.${phase}.name`) }}</h2>
        <LevelText class="text-lg" :text="`acids.mix.${phase}`" />
      </div>
      <p class="text-sm">{{ t('acids.mix.setup', { acid: ACID_ML }) }}</p>
    </div>
  </div>
</template>
