<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import LevelText from '@/topics/LevelText.vue';
import { divisionScene } from './divisionScene';
import ParentLegend from './ParentLegend.vue';
import StageSteps from './StageSteps.vue';
import { CHROMATIDS, MITOSIS, mitosisAt } from './stages';

const { t } = useI18n();
const at = ref(0);
const stages = MITOSIS.map(mitosisAt);
const ends = CHROMATIDS.map(({ parent }) => parent);
const setup = divisionScene(() => ({ stages, at: at.value, ends, swappedFrom: Infinity }));
const names = computed(() => MITOSIS.map((stage) => t(`division.mitosis.${stage}.name`)));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[44dvh] min-h-64 rounded-box bg-biology lg:h-[62dvh]" :setup="setup" :label="t('division.mitosisScene')" />
    <div class="flex flex-col gap-5">
      <StageSteps v-model="at" :names="names" />
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ names[at] }}</h2>
        <LevelText class="text-lg" :text="`division.mitosis.${MITOSIS[at]}`" />
      </div>
      <ParentLegend />
      <LevelText text="division.why" />
    </div>
  </div>
</template>
