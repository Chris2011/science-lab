<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { countOf, fertilise, harvest, newCycle, PLACES, situationOf, step } from './cycle';
import { cycleScene, NUTRIENT_COLOR } from './cycleScene';

const { t, n } = useI18n();
const ROUND_SECONDS = 0.6;
const cycle = shallowRef(newCycle());
const decomposers = ref(true);
let due = 0;
const setup = cycleScene(
  () => ({ cycle: cycle.value, decomposers: decomposers.value }),
  (seconds) => {
    due += seconds;
    if (due > ROUND_SECONDS) {
      due = 0;
      cycle.value = step(cycle.value, decomposers.value, Math.random);
    }
  },
);
const situation = computed(() => situationOf(cycle.value, decomposers.value));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-3">
      <SceneView class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[58dvh]" :setup="setup" :label="t('ecosystems.cycleScene')" />
      <p class="flex items-center gap-2 text-sm">
        <span class="size-3 shrink-0 rounded-full ring-1 ring-base-content/40" :style="{ background: NUTRIENT_COLOR }" aria-hidden="true" />
        {{ t('ecosystems.ball') }}
      </p>
    </div>
    <div class="flex flex-col gap-5">
      <SlToggle v-model="decomposers" :label="t('ecosystems.decomposers')" />
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" @click="cycle = harvest(cycle)">{{ t('ecosystems.harvest') }}</SlButton>
        <SlButton size="sm" :disabled="countOf(cycle, 'gone') === 0" @click="cycle = fertilise(cycle)">{{
          t('ecosystems.fertilise')
        }}</SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <template v-for="place in PLACES" :key="place">
          <dt>{{ t(`ecosystems.place.${place}`) }}</dt>
          <dd class="text-right font-extrabold tabular-nums">{{ n(countOf(cycle, place)) }}</dd>
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`ecosystems.cycle.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`ecosystems.cycle.${situation}`" />
      </div>
      <LevelText text="ecosystems.cycle.about" />
    </div>
  </div>
</template>
