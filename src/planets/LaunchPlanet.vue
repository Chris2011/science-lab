<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { limitsOf, outcomeOf } from './launch';
import { type FlightState, launchScene } from './launchScene';

/** Launch a planet sideways and see whether it falls, circles or leaves. */
const { t, n } = useI18n();

const state = reactive<FlightState>({ launch: { speed: 24, star: 1 }, round: 0, distance: 1, speed: 24, years: 0, flying: true });
const setup = launchScene(state);

const outcome = computed(() => outcomeOf(state.launch));
const limits = computed(() => limitsOf(state.launch.star));
const short = (value: number, digits = 2) => n(value, { maximumFractionDigits: digits });
const values = computed(() => {
  const result = outcome.value;
  const { circle, escape } = limits.value;
  const orbit: Record<string, string> =
    'year' in result ? { nearest: short(result.nearest), farthest: short(result.farthest), year: short(result.year) } : {};
  return { circle: short(circle, 1), escape: short(escape, 1), ...orbit };
});
const live = computed(() => [
  { id: 'years', value: t('planets.years', { value: short(state.years, 1) }) },
  { id: 'distance', value: t('planets.au', { value: short(state.distance) }) },
  { id: 'speed', value: `${short(state.speed, 0)} km/s` },
]);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView
      class="h-[46dvh] min-h-72 rounded-box bg-physics lg:h-[60dvh]"
      :setup="setup"
      :label="t('planets.launchScene', { outcome: t(`planets.outcome.${outcome.kind}.name`) })"
    />
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="state.launch.speed"
        :label="t('planets.launchSpeed')"
        :value-text="`${state.launch.speed} km/s`"
        :min="0"
        :max="60"
      />
      <SlRange
        v-model="state.launch.star"
        :label="t('planets.star')"
        :value-text="t('planets.suns', { value: short(state.launch.star, 1) })"
        :min="0.2"
        :max="3"
        :step="0.1"
      />
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`planets.outcome.${outcome.kind}.name`) }}</h2>
        <LevelText class="text-lg" :text="`planets.outcome.${outcome.kind}`" :values="values" />
      </div>
      <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t border-base-300 pt-4">
        <template v-for="one in live" :key="one.id">
          <dt>{{ t(`planets.live.${one.id}`) }}</dt>
          <dd class="font-bold tabular-nums">{{ one.value }}</dd>
        </template>
      </dl>
      <SlButton class="self-start" @click="state.round += 1">{{ t('planets.again') }}</SlButton>
    </div>
  </div>
</template>
