<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import EnergyHill from './EnergyHill.vue';
import { createMix, moveMix, pairsIn, shareStrong } from './mix';
import { mixScene } from './mixScene';
import PairsCurve from './PairsCurve.vue';

const { t, n } = useI18n();
const EVERY = 0.25;
const SPAN = 60;
const state = reactive({ celsius: 20, count: 60, catalyst: false });
const conditions = computed(() => ({ temperature: state.celsius + 273.15, catalyst: state.catalyst }));

let mix = createMix(state.count);
let sinceLast = 0;
const shares = ref([0]);
function restart() {
  mix = createMix(state.count, Math.floor(Math.random() * 1e9));
  sinceLast = 0;
  shares.value = [0];
}
watch(() => state.count, restart);
const setup = mixScene(
  (seconds) => {
    moveMix(mix, conditions.value, seconds);
    sinceLast += Math.min(seconds, 0.05);
    if (sinceLast >= EVERY) {
      sinceLast -= EVERY;
      shares.value = [...shares.value, pairsIn(mix) / mix.count].slice(-(SPAN / EVERY + 1));
    }
    return mix;
  },
  () => state.catalyst,
);
const now = computed(() => shares.value.at(-1)!);
const strong = computed(() => n(shareStrong(conditions.value) * 100, { maximumSignificantDigits: 2 }));
const situation = computed(() => {
  if (state.catalyst) {
    return 'catalyst';
  }
  if (state.celsius < 100) {
    return 'cold';
  }
  return state.celsius < 250 ? 'warm' : 'hot';
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[40dvh] min-h-64 rounded-box bg-chemistry lg:h-[50dvh]"
        :setup="setup"
        :label="t('rates.box', { count: n(state.count), share: n(Math.round(now * 100)) })"
      />
      <PairsCurve :shares="shares" :every="EVERY" :span="SPAN" />
    </div>
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="state.celsius"
        :label="t('rates.temperature')"
        :value-text="`${n(state.celsius)} °C`"
        :min="0"
        :max="400"
        :step="5"
      />
      <SlRange
        v-model="state.count"
        :label="t('rates.amount')"
        :value-text="t('rates.each', { count: n(state.count) })"
        :min="20"
        :max="120"
        :step="10"
      />
      <div class="flex flex-wrap items-center gap-4">
        <SlToggle v-model="state.catalyst" :label="t('rates.catalyst')" />
        <SlButton size="sm" @click="restart">{{ t('rates.restart') }}</SlButton>
      </div>
      <div>
        <p class="text-4xl font-extrabold tabular-nums">{{ n(Math.round(now * 100)) }} %</p>
        <p>{{ t('rates.paired') }}</p>
      </div>
      <p>{{ t('rates.strong', { share: strong }) }}</p>
      <EnergyHill :catalyst="state.catalyst" />
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`rates.result.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`rates.result.${situation}`" />
      </div>
    </div>
  </div>
</template>
