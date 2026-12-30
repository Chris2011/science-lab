<script setup lang="ts">
import { computed, reactive, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { seededRandom } from '@/shared/random';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { ratesOf, situationOf } from './flask';
import { add, moveGas, newGas, pairsIn, takeSingles } from './gas';
import { GAS_COLORS, gasScene } from './gasScene';

const { t, n } = useI18n();
const gas = newGas(140, seededRandom(2));
const state = reactive({ celsius: 25, size: 100 });
const conditions = computed(() => ({ celsius: state.celsius, volume: state.size / 100 }));
const counts = shallowRef({ singles: 140, pairs: 0 });
/** Smoothed, so that the bars do not flicker. */
const rates = ref({ breaking: 0, joining: 0 });
const setup = gasScene(
  (seconds) => {
    moveGas(gas, conditions.value, Math.min(seconds, 0.05));
    const pairs = pairsIn(gas);
    const singles = gas.halves.length - pairs * 2;
    if (pairs !== counts.value.pairs || singles !== counts.value.singles) {
      counts.value = { singles, pairs };
    }
    const now = ratesOf(singles, pairs, conditions.value);
    const ease = 1 - Math.exp(-seconds * 3);
    rates.value = {
      breaking: rates.value.breaking + (now.breaking - rates.value.breaking) * ease,
      joining: rates.value.joining + (now.joining - rates.value.joining) * ease,
    };
    return gas;
  },
  () => conditions.value.volume,
);
const situation = computed(() => situationOf(counts.value.singles, counts.value.pairs, conditions.value));
const bars = computed(() => (['joining', 'breaking'] as const).map((id) => ({ id, width: `${Math.min(100, rates.value[id] * 8)}%` })));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[40dvh] min-h-64 rounded-box bg-chemistry lg:h-[52dvh]" :setup="setup" :label="t('equilibrium.flaskScene')" />
      <dl class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
        <template v-for="{ id, width } in bars" :key="id">
          <dt>{{ t(`equilibrium.rate.${id}`) }}</dt>
          <dd class="h-4 rounded-full bg-base-200"><div class="h-full rounded-full bg-primary" :style="{ width }" /></dd>
        </template>
      </dl>
    </div>
    <div class="flex flex-col gap-5">
      <SlRange v-model="state.celsius" :label="t('equilibrium.temperature')" :value-text="`${n(state.celsius)} °C`" :min="0" :max="100" />
      <SlRange
        v-model="state.size"
        :label="t('equilibrium.volume')"
        :value-text="n(state.size / 100, { style: 'percent' })"
        :min="30"
        :max="100"
      />
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" :disabled="counts.singles + counts.pairs * 2 > 220" @click="add(gas, 30)">{{ t('equilibrium.add') }}</SlButton>
        <SlButton size="sm" :disabled="counts.singles < 20" @click="takeSingles(gas, 20)">{{ t('equilibrium.take') }}</SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <template
          v-for="[id, color] in [
            ['singles', GAS_COLORS.single],
            ['pairs', GAS_COLORS.pair],
          ] as const"
          :key="id"
        >
          <dt class="flex items-center gap-2">
            <span class="size-3 rounded-full ring-1 ring-base-content/40" :style="{ background: color }" aria-hidden="true" />
            {{ t(`equilibrium.${id}`) }}
          </dt>
          <dd class="text-right font-extrabold tabular-nums">{{ n(counts[id]) }}</dd>
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`equilibrium.flask.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`equilibrium.flask.${situation}`" />
      </div>
      <LevelText text="equilibrium.flask.about" />
    </div>
  </div>
</template>
