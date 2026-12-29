<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { type StageModel, stagedZoom } from '@/shared/scene/stagedZoom';
import { clampDepth } from '@/shared/scene/zoomLayers';
import ZoomView from '@/shared/scene/ZoomView.vue';
import { SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { createBrain, createNerve, createNeuron } from './nerveModel';
import { type NameOf, STAGE_SIZE, type StageId, STAGES } from './stages';
import { createChannel, createSynapse } from './synapseModel';

const { t, locale } = useI18n();
/** `on`: signals are on their way. */
const state = reactive({ depth: 0, on: true });
const nameOf: NameOf = (part) => t(`nerves.part.${part}`);
const createModels = () => {
  const models: Record<StageId, StageModel> = {
    brain: createBrain(nameOf),
    nerve: createNerve(nameOf),
    neuron: createNeuron(nameOf),
    synapse: createSynapse(nameOf),
    channel: createChannel(nameOf),
  };
  return Object.values(models);
};
const setup = stagedZoom(state, createModels, () => (state.depth = clampDepth(Math.round(state.depth) + 1, STAGES.length)));
const stage = computed(() => STAGES[Math.round(state.depth)]!);
const steps = computed(() => STAGES.map((id) => ({ name: t(`nerves.stage.${id}.name`), power: STAGE_SIZE[id] })));
</script>

<template>
  <!-- the labels in the scene are drawn once, so another language needs a new scene -->
  <ZoomView
    :key="locale"
    v-model:depth="state.depth"
    class="bg-biology"
    :steps="steps"
    :setup="setup"
    :label="t('nerves.scene', { stage: t(`nerves.stage.${stage}.name`) })"
  >
    <LevelText :text="`nerves.stage.${stage}`" />
    <SlToggle v-model="state.on" :label="t('nerves.on')" />
  </ZoomView>
</template>
