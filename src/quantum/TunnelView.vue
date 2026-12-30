<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { solve } from './tunnel';
import { tunnelScene } from './tunnelScene';

const { t, n } = useI18n();
const barrier = reactive({ energy: 2, height: 4, width: 0.2 });
const setup = tunnelScene(barrier);
const through = computed(() => solve(barrier).through);
const outcome = computed(() => (barrier.energy > barrier.height ? 'over' : through.value > 0.001 ? 'through' : 'thick'));
const percent = computed(() => {
  const value = through.value * 100;
  return value < 0.001 ? '< 0.001'.replace('0.001', n(0.001, { maximumFractionDigits: 3 })) : n(value, { maximumSignificantDigits: 3 });
});
const oneOf = computed(() => n(Math.round(1 / through.value), { maximumSignificantDigits: 2 }));
const USES = ['sun', 'microscope', 'memory'] as const;
</script>

<template>
  <div class="flex flex-col gap-8">
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView class="h-[44dvh] min-h-64 rounded-box bg-physics lg:h-[56dvh]" :setup="setup" :label="t('quantum.tunnelScene')" />
      <div class="flex flex-col gap-5">
        <SlRange
          v-model="barrier.energy"
          :label="t('quantum.energy')"
          :value-text="`${n(barrier.energy)} eV`"
          :min="0.5"
          :max="10"
          :step="0.1"
        />
        <SlRange
          v-model="barrier.height"
          :label="t('quantum.height')"
          :value-text="`${n(barrier.height)} eV`"
          :min="0.5"
          :max="10"
          :step="0.1"
        />
        <SlRange
          v-model="barrier.width"
          :label="t('quantum.width')"
          :value-text="`${n(barrier.width)} nm`"
          :min="0.05"
          :max="1"
          :step="0.05"
        />
        <p class="text-lg">
          {{ t('quantum.passes') }} <strong class="text-2xl tabular-nums">{{ percent }} %</strong><br />{{
            t('quantum.oneOf', { count: oneOf })
          }}
        </p>
        <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
          <h2 class="text-2xl font-bold">{{ t(`quantum.wall.${outcome}.name`) }}</h2>
          <LevelText class="text-lg" :text="`quantum.wall.${outcome}`" />
        </div>
      </div>
    </div>
    <section class="grid gap-6 md:grid-cols-3">
      <div v-for="use in USES" :key="use" class="flex flex-col gap-2">
        <h2 class="text-xl font-bold">{{ t(`quantum.use.${use}.name`) }}</h2>
        <LevelText :text="`quantum.use.${use}`" />
      </div>
    </section>
  </div>
</template>
