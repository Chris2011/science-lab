<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { BALANCED, pressureOf, stateOf } from './osmosis';
import { type OsmosisState, osmosisScene } from './osmosisScene';

const { t, n } = useI18n();
const state = reactive<OsmosisState>({ percent: 0.9, volume: 100, burst: false, round: 0 });
const setup = osmosisScene(state);
const outcome = computed(() => (state.burst ? 'bursts' : stateOf(state.percent)));
/** Sea water has 3.5 % salts of all kinds. */
const LIQUIDS = { pure: 0, drip: BALANCED, sea: 3.5 } as const;
function choose(percent: number) {
  state.percent = percent;
  state.round++;
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-chemistry lg:h-[60dvh]" :setup="setup" :label="t('solutions.osmosisScene')" />
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm">{{ t('solutions.putInto') }}</span>
        <SlButton v-for="(percent, id) in LIQUIDS" :key="id" size="sm" @click="choose(percent)">{{ t(`solutions.liquid.${id}`) }}</SlButton>
      </div>
      <SlRange v-model="state.percent" :label="t('solutions.saltAround')" :value-text="`${n(state.percent)} %`" :max="5" :step="0.1" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('solutions.volume') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ state.burst ? '–' : `${n(state.volume)} %` }}</dd>
        <dt>{{ t('solutions.pressure') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(pressureOf(state.percent), { maximumFractionDigits: 1 }) }} bar</dd>
      </dl>
      <div v-if="state.burst">
        <SlButton size="sm" variant="primary" @click="choose(BALANCED)">{{ t('solutions.freshCell') }}</SlButton>
      </div>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`solutions.cell.${outcome}.name`) }}</h2>
        <LevelText class="text-lg" :text="`solutions.cell.${outcome}`" />
      </div>
      <LevelText text="solutions.reverse" />
    </div>
  </div>
</template>
