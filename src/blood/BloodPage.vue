<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { type StageModel, stagedZoom } from '@/shared/scene/stagedZoom';
import { clampDepth } from '@/shared/scene/zoomLayers';
import ZoomView from '@/shared/scene/ZoomView.vue';
import { SlButton, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import TopicPage from '@/topics/TopicPage.vue';
import { createBloodCells, createRedCell, createVessel } from './bloodModel';
import de from './de.json';
import en from './en.json';
import { createHaem, createHaemoglobin } from './haemoglobinModel';
import { type NameOf, STAGE_SIZE, type StageId, STAGES } from './stages';

registerTexts({ en, de });
const { t, locale } = useI18n();

/** `on`: the blood carries oxygen. */
const state = reactive({ depth: 0, on: true });
const nameOf: NameOf = (part) => t(`blood.part.${part}`);
const createModels = () => {
  const models: Record<StageId, StageModel> = {
    vessel: createVessel(nameOf),
    cells: createBloodCells(nameOf),
    redCell: createRedCell(),
    haemoglobin: createHaemoglobin(nameOf),
    haem: createHaem(nameOf),
  };
  return Object.values(models);
};
const setup = stagedZoom(state, createModels, () => (state.depth = clampDepth(Math.round(state.depth) + 1, STAGES.length)));
const stage = computed(() => STAGES[Math.round(state.depth)]!);
const steps = computed(() => STAGES.map((id) => ({ name: t(`blood.stage.${id}.name`), power: STAGE_SIZE[id] })));
</script>

<template>
  <TopicPage topic="blood">
    <!-- the labels in the scene are drawn once, so another language needs a new scene -->
    <ZoomView
      :key="locale"
      v-model:depth="state.depth"
      class="bg-biology"
      :steps="steps"
      :setup="setup"
      :label="t('blood.scene', { stage: t(`blood.stage.${stage}.name`) })"
    >
      <LevelText :text="`blood.stage.${stage}`" />
      <SlToggle v-model="state.on" :label="t('blood.oxygen')" />
      <SlButton v-if="stage === 'haem'" variant="bare" class="self-start underline" to="/chemistry/elements/Fe">
        {{ t('blood.toIron') }}
      </SlButton>
      <SlButton v-if="stage === 'haem'" variant="bare" class="self-start underline" to="/biology/leaf">{{ t('blood.toLeaf') }}</SlButton>
    </ZoomView>
  </TopicPage>
</template>
