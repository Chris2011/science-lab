<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { FLOOR_SIZE, mutate, newTissue, treat, wound } from './tissue';
import { TISSUE_COLORS, tissueScene, type TissueState } from './tissueScene';

const { t, n } = useI18n();
let tissue = newTissue(Math.random);
const state = reactive<TissueState>({ healthy: 7, mutant: 0 });
const setup = tissueScene(() => tissue, state);
const treated = ref(false);
const situation = computed(() => {
  if (state.mutant > 0) {
    return treated.value ? 'treated' : 'tumour';
  }
  if (treated.value) {
    return 'cured';
  }
  return state.healthy < FLOOR_SIZE * 0.97 ? 'growing' : 'full';
});
const ACTIONS = {
  wound: () => wound(tissue),
  mutate: () => {
    treated.value = false;
    mutate(tissue);
  },
  treat: () => {
    treated.value = true;
    treat(tissue);
  },
  restart: () => {
    treated.value = false;
    tissue = newTissue(Math.random);
  },
};
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-biology lg:h-[60dvh]" :setup="setup" :label="t('division.tissueScene')" />
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap gap-2">
        <SlButton v-for="(act, id) in ACTIONS" :key="id" size="sm" :disabled="id === 'treat' && state.mutant === 0" @click="act">
          {{ t(`division.action.${id}`) }}
        </SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <template v-for="kind in ['healthy', 'mutant'] as const" :key="kind">
          <dt class="flex items-center gap-2">
            <span class="size-3 rounded-full" :style="{ background: TISSUE_COLORS[kind] }" />{{ t(`division.${kind}`) }}
          </dt>
          <dd class="text-right font-extrabold tabular-nums">{{ n(state[kind]) }}</dd>
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`division.situation.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`division.situation.${situation}`" />
      </div>
      <LevelText text="division.brakes" />
    </div>
  </div>
</template>
