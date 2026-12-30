<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type GrowState, growScene } from './growScene';

const { t, n } = useI18n();
const state = reactive<GrowState>({ haste: 5, round: 0, blocks: 1, smooth: 100 });
const setup = growScene(state);
const pace = computed(() => (state.haste < 25 ? 'slow' : state.haste < 65 ? 'middle' : 'fast'));
const EXAMPLES = ['cave', 'snow', 'heat'] as const;
</script>

<template>
  <div class="flex flex-col gap-8">
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView class="h-[44dvh] min-h-64 rounded-box bg-chemistry lg:h-[60dvh]" :setup="setup" :label="t('solutions.growScene')" />
      <div class="flex flex-col gap-5">
        <SlRange v-model="state.haste" :label="t('solutions.haste')" :value-text="t(`solutions.pace.${pace}.name`)" />
        <div>
          <SlButton size="sm" variant="primary" @click="state.round++">{{ t('solutions.newSeed') }}</SlButton>
        </div>
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
          <dt>{{ t('solutions.blocks') }}</dt>
          <dd class="text-right font-extrabold tabular-nums">{{ n(state.blocks) }}</dd>
          <dt>{{ t('solutions.smooth') }}</dt>
          <dd class="text-right font-extrabold tabular-nums">{{ n(state.smooth) }} %</dd>
        </dl>
        <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
          <h2 class="text-2xl font-bold">{{ t(`solutions.pace.${pace}.name`) }}</h2>
          <LevelText class="text-lg" :text="`solutions.pace.${pace}`" />
        </div>
      </div>
    </div>
    <section class="grid gap-6 md:grid-cols-3">
      <div v-for="example in EXAMPLES" :key="example" class="flex flex-col gap-2">
        <h2 class="text-xl font-bold">{{ t(`solutions.example.${example}.name`) }}</h2>
        <LevelText :text="`solutions.example.${example}`" />
      </div>
    </section>
  </div>
</template>
