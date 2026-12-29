<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type ClockState, clockScene } from './clockScene';
import { gammaOf } from './relativity';

const { t, n } = useI18n();
const state = reactive<ClockState>({ beta: 0.8, round: 0, rest: 0, moving: 0 });
const setup = clockScene(state);
const percent = computed({
  get: () => Math.round(state.beta * 100),
  set: (value: number) => (state.beta = value / 100),
});
const gamma = computed(() =>
  n(gammaOf(state.beta), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }),
);
const EXAMPLES = ['gps', 'muon', 'flight'] as const;
</script>

<template>
  <div class="flex flex-col gap-8">
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView class="h-[44dvh] min-h-72 rounded-box bg-physics lg:h-[60dvh]" :setup="setup" :label="t('relativity.clockScene')" />
      <div class="flex flex-col gap-5">
        <SlRange
          v-model="percent"
          :label="t('relativity.speed')"
          :value-text="t('relativity.ofLight', { percent: n(percent) })"
          :max="99"
        />
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
          <dt>{{ t('relativity.moving') }}</dt>
          <dd class="text-right text-3xl font-extrabold tabular-nums">
            {{ n(state.moving) }}
          </dd>
          <dt>{{ t('relativity.rest') }}</dt>
          <dd class="text-right text-3xl font-extrabold tabular-nums">
            {{ n(state.rest) }}
          </dd>
        </dl>
        <div>
          <SlButton size="sm" @click="state.round++">{{ t('relativity.zero') }}</SlButton>
        </div>
        <p class="text-lg font-bold">{{ t('relativity.slower', { gamma }) }}</p>
        <LevelText class="text-lg" text="relativity.clock" :values="{ gamma }" />
      </div>
    </div>
    <section class="grid gap-6 md:grid-cols-3">
      <div v-for="example in EXAMPLES" :key="example" class="flex flex-col gap-2">
        <h2 class="text-xl font-bold">
          {{ t(`relativity.example.${example}.name`) }}
        </h2>
        <LevelText :text="`relativity.example.${example}`" />
      </div>
    </section>
  </div>
</template>
