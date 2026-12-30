<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import EngineDiagram from './EngineDiagram.vue';
import { bestFlows, COLD, gainOf, HOT, type Mode, MODES, REAL_PUMP, situationOf } from './engine';

const { t, n } = useI18n();
const state = reactive<{ mode: Mode; hot: number; cold: number }>({ mode: 'engine', hot: 500, cold: 20 });
const modes = computed(() => MODES.map((value) => ({ value, label: t(`heat.mode.${value}`) })));
const flows = computed(() => bestFlows(state.hot, state.cold));
const situation = computed(() => situationOf(state.mode, flows.value));
const degrees = (value: number) => `${n(value)} °C`;
const share = (value: number) => n(value / 100, { style: 'percent' });
const facts = computed(() => {
  if (!flows.value) {
    return [];
  }
  if (state.mode === 'engine') {
    return [
      { id: 'best', value: share(flows.value.work) },
      { id: 'lost', value: share(flows.value.cold) },
    ];
  }
  const gain = gainOf(flows.value);
  return [
    { id: 'gain', value: n(gain, { maximumFractionDigits: 1 }) },
    { id: 'realGain', value: n(gain * REAL_PUMP, { maximumFractionDigits: 1 }) },
  ];
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-3 rounded-box bg-physics p-4">
      <EngineDiagram :flows="flows" :mode="state.mode" :hot="state.hot" :cold="state.cold" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.mode" :label="t('heat.mode.label')" :options="modes" />
      <SlRange
        v-model="state.hot"
        :label="t(`heat.hotSide.${state.mode}`)"
        :value-text="degrees(state.hot)"
        :min="HOT.min"
        :max="HOT.max"
        :step="5"
      />
      <SlRange
        v-model="state.cold"
        :label="t(`heat.coldSide.${state.mode}`)"
        :value-text="degrees(state.cold)"
        :min="COLD.min"
        :max="COLD.max"
      />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <template v-for="{ id, value } in facts" :key="id">
          <dt>{{ t(`heat.${id}`) }}</dt>
          <dd class="text-right font-extrabold tabular-nums">{{ value }}</dd>
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`heat.engineState.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`heat.engineState.${situation}`" />
      </div>
      <LevelText text="heat.engineState.about" />
    </div>
  </div>
</template>
