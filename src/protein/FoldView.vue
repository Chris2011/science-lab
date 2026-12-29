<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { foldScene } from './foldScene';
import { MELTS } from './folding';
import { KIND_COLORS } from './gene';

const { t, n } = useI18n();
const state = reactive({ celsius: 37, round: 0, size: 20 });
const setup = foldScene(state);
const shape = computed(() => {
  if (state.size < 8) {
    return 'folded';
  }
  return state.celsius > MELTS ? 'open' : 'folding';
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-biology lg:h-[60dvh]" :setup="setup" :label="t('protein.foldScene')" />
    <div class="flex flex-col gap-5">
      <SlRange v-model="state.celsius" :label="t('protein.temperature')" :value-text="`${n(state.celsius)} °C`" :min="5" :max="100" />
      <div>
        <SlButton size="sm" variant="primary" @click="state.round++">{{ t('protein.again') }}</SlButton>
      </div>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <li v-for="kind in ['oily', 'negative'] as const" :key="kind" class="flex items-center gap-1.5">
          <span class="size-3 rounded-full" :style="{ background: KIND_COLORS[kind] }" />
          {{ t(kind === 'oily' ? 'protein.kind.oily' : 'protein.likesWater') }}
        </li>
      </ul>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">
          {{ t(`protein.shape.${shape}.name`) }}
        </h2>
        <LevelText class="text-lg" :text="`protein.shape.${shape}`" />
      </div>
      <LevelText text="protein.model" />
    </div>
  </div>
</template>
