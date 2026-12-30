<script setup lang="ts">
import { computed, reactive, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { escaping, freshSoda, MOLAR_MASS, passSoda, situationOf } from './soda';
import { sodaScene } from './sodaScene';

const { t, n } = useI18n();
const state = reactive({ celsius: 20, open: false });
const soda = shallowRef(freshSoda(state.celsius));
const start = soda.value.dissolved;
/** Seconds of shaking still to come. */
const shaking = ref(0);
const setup = sodaScene((seconds) => {
  shaking.value = Math.max(0, shaking.value - seconds);
  const shaken = shaking.value > 0;
  soda.value = passSoda(soda.value, { ...state, shaken }, seconds);
  return {
    bubbling: Math.min(1, Math.max(0, escaping(soda.value, state.celsius, shaken) * 110)),
    dissolved: soda.value.dissolved / start,
    above: Math.min(1, soda.value.pressure / 6),
    open: state.open,
    shaken,
  };
});
const situation = computed(() => situationOf(soda.value, state.celsius, state.open));
function refill() {
  state.open = false;
  soda.value = freshSoda(state.celsius);
}
const oneDigit = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-chemistry lg:h-[60dvh]" :setup="setup" :label="t('equilibrium.sodaScene')" />
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" variant="primary" @click="state.open = !state.open">{{
          t(state.open ? 'equilibrium.close' : 'equilibrium.open')
        }}</SlButton>
        <SlButton size="sm" @click="shaking = 2">{{ t('equilibrium.shake') }}</SlButton>
        <SlButton size="sm" @click="refill">{{ t('equilibrium.refill') }}</SlButton>
      </div>
      <SlRange v-model="state.celsius" :label="t('equilibrium.temperature')" :value-text="`${n(state.celsius)} °C`" :min="2" :max="45" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('equilibrium.dissolved') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(soda.dissolved * MOLAR_MASS, oneDigit) }} g/l</dd>
        <dt>{{ t('equilibrium.above') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(soda.pressure, oneDigit) }} bar</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`equilibrium.soda.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`equilibrium.soda.${situation}`" />
      </div>
      <LevelText text="equilibrium.soda.about" />
    </div>
  </div>
</template>
