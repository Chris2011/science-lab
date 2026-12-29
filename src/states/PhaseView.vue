<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { boxScene } from './boxScene';
import PhaseDiagram from './PhaseDiagram.vue';
import { DIAGRAMS, gasPoint, KELVIN, phaseOf, type PlaceId, PLACES, SUBSTANCES, type SubstanceId } from './phases';

const { t, n } = useI18n();
const PASCAL_PER_BAR = 1e5;
/** `power`: the pressure in Pa as power of ten, so the slider reaches from Mars to the deep sea. */
const state = reactive<{ substance: SubstanceId; celsius: number; power: number }>({
  substance: 'water',
  celsius: 20,
  power: Math.log10(PLACES.sea),
});
const range = computed(() => DIAGRAMS[state.substance].range);
watch(range, ([from, to]) => (state.celsius = Math.min(to, Math.max(from, state.celsius))));
const pressure = computed(() => 10 ** state.power);
const phase = computed(() => phaseOf(state.substance, state.celsius + KELVIN, pressure.value));
const setup = boxScene({
  get substance() {
    return state.substance;
  },
  get phase() {
    return phase.value;
  },
  get temperature() {
    return state.celsius + KELVIN;
  },
});
const substances = computed(() => SUBSTANCES.map((value) => ({ value, label: t(`states.substance.${value}`) })));
const bar = computed(() => `${n(pressure.value / PASCAL_PER_BAR, { maximumSignificantDigits: 2 })} bar`);
const turning = computed(() => {
  const point = gasPoint(state.substance, pressure.value);
  if (point === null) {
    return t('states.never');
  }
  const temperature = `${n(point.temperature - KELVIN, { maximumFractionDigits: 0 })} °C`;
  return t(point.boils ? 'states.boils' : 'states.sublimes', { temperature });
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[40dvh] min-h-64 rounded-box bg-chemistry lg:h-[52dvh]"
        :setup="setup"
        :label="t('states.scene', { substance: t(`states.substance.${state.substance}`), phase: t(`states.short.${phase}`) })"
      />
      <PhaseDiagram :substance="state.substance" :celsius="state.celsius" :pressure="pressure" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.substance" :label="t('states.substance.label')" :options="substances" />
      <SlRange
        :key="state.substance"
        v-model="state.celsius"
        :label="t('states.temperature')"
        :value-text="`${n(state.celsius)} °C`"
        :min="range[0]"
        :max="range[1]"
      />
      <SlRange v-model="state.power" :label="t('states.pressure')" :value-text="bar" :min="2" :max="8" :step="0.01" />
      <div class="flex flex-wrap gap-2" role="group" :aria-label="t('states.place.label')">
        <SlButton v-for="(pascal, place) in PLACES" :key="place" size="sm" @click="state.power = Math.log10(pascal)">
          {{ t(`states.place.${place satisfies PlaceId}`) }}
        </SlButton>
      </div>
      <p class="font-semibold">{{ turning }}</p>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`states.phase.${phase}.name`) }}</h2>
        <LevelText class="text-lg" :text="`states.phase.${phase}`" />
      </div>
      <LevelText :text="`states.about.${state.substance}`" />
    </div>
  </div>
</template>
