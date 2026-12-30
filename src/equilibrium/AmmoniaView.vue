<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { HEAT_RANGE, shareInBalance, shareReached, situationOf } from './ammonia';
import AmmoniaCurve from './AmmoniaCurve.vue';
import { ammoniaScene } from './ammoniaScene';

const { t, n } = useI18n();
const state = reactive({ celsius: 330, bar: 50, iron: true });
const possible = computed(() => shareInBalance(state.celsius, state.bar));
const reached = computed(() => shareReached(state.celsius, state.bar, state.iron));
const setup = ammoniaScene(() => ({ ...state, share: reached.value }));
const situation = computed(() => situationOf(state.celsius, state.bar, state.iron));
const percent = (share: number) => n(share, { style: 'percent', maximumFractionDigits: share < 0.1 ? 1 : 0 });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[36dvh] min-h-60 rounded-box bg-chemistry lg:h-[44dvh]" :setup="setup" :label="t('equilibrium.ammoniaScene')" />
      <AmmoniaCurve :celsius="state.celsius" :bar="state.bar" :iron="state.iron" />
    </div>
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="state.celsius"
        :label="t('equilibrium.temperature')"
        :value-text="`${n(state.celsius)} °C`"
        :min="HEAT_RANGE.min"
        :max="HEAT_RANGE.max"
        :step="10"
      />
      <SlRange v-model="state.bar" :label="t('equilibrium.pressure')" :value-text="`${n(state.bar)} bar`" :min="10" :max="400" :step="10" />
      <SlToggle v-model="state.iron" :label="t('equilibrium.iron')" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('equilibrium.possible') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ percent(possible) }}</dd>
        <dt>{{ t('equilibrium.reached') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ percent(reached) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`equilibrium.ammonia.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`equilibrium.ammonia.${situation}`" />
      </div>
      <LevelText text="equilibrium.ammonia.about" />
    </div>
  </div>
</template>
