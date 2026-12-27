<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { clampDepth } from '@/shared/scene/zoomLayers';
import ZoomView from '@/shared/scene/ZoomView.vue';
import { SlButton, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import { leafScene, type LeafState } from './leafScene';
import { STAGE_SIZE, STAGES } from './stages';

registerTexts({ en, de });
const { t, locale } = useI18n();

const state = reactive<LeafState>({ depth: 0, day: true });
const setup = leafScene(
  state,
  (part) => t(`leaf.part.${part}`),
  () => (state.depth = clampDepth(Math.round(state.depth) + 1, STAGES.length)),
);
const stage = computed(() => STAGES[Math.round(state.depth)]!);
const steps = computed(() => STAGES.map((id) => ({ name: t(`leaf.stage.${id}.name`), power: STAGE_SIZE[id] })));
</script>

<template>
  <TopicPage topic="leaf">
    <!-- the labels in the scene are drawn once, so another language needs a new scene -->
    <ZoomView
      :key="locale"
      v-model:depth="state.depth"
      class="bg-biology"
      :steps="steps"
      :setup="setup"
      :label="t('leaf.scene', { stage: t(`leaf.stage.${stage}.name`) })"
    >
      <LevelText :text="`leaf.stage.${stage}`" />
      <SlToggle v-model="state.day" :label="t('leaf.sunlight')" />
      <SlButton v-if="stage === 'cell'" variant="bare" class="self-start underline" to="/biology/cell">{{ t('leaf.toCell') }}</SlButton>
      <SlButton v-if="stage === 'chlorophyll'" variant="bare" class="self-start underline" to="/chemistry/elements/Mg">
        {{ t('leaf.toMagnesium') }}
      </SlButton>
    </ZoomView>
  </TopicPage>
</template>
