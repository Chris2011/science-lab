<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import bloodDe from '@/blood/de.json';
import bloodEn from '@/blood/en.json';
import { createTissue } from '@/leaf/leafModel';
import leafDe from '@/leaf/de.json';
import leafEn from '@/leaf/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import { type StageModel, stagedZoom } from '@/shared/scene/stagedZoom';
import { clampDepth } from '@/shared/scene/zoomLayers';
import ZoomView from '@/shared/scene/ZoomView.vue';
import { SlButton } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import TopicPage from '@/topics/TopicPage.vue';
import { type Subject, TOPICS } from '@/topics/topics';
import ClimbCalculator from './ClimbCalculator.vue';
import { createClimber } from './climbingModel';
import de from './de.json';
import en from './en.json';
import { createSarcomere } from './muscleModel';
import type { NameOf } from './parts';
import { createSugar, createSugaryBlood } from './sugarModel';
import { createSun } from './sunModel';
import { START, STATION, type StationId, STATIONS } from './sunToMuscle';

// leaf and blood are the models of their topics, so their labels come from there
registerTexts({ en: leafEn, de: leafDe });
registerTexts({ en: bloodEn, de: bloodDe });
registerTexts({ en, de });
const { t, n, locale } = useI18n();

const COLORS: Record<Subject, string> = { chemistry: 'bg-chemistry', biology: 'bg-biology', physics: 'bg-physics' };
const state = reactive({ depth: 0, on: true });
const nameOf: NameOf = (part) => t(`sunToMuscle.part.${part}`);
const createModels = () => {
  const models: Record<StationId, StageModel> = {
    sun: createSun(nameOf),
    leaf: createTissue((part) => t(`leaf.part.${part}`)),
    sugar: createSugar(),
    blood: createSugaryBlood(nameOf, (part) => t(`blood.part.${part}`)),
    muscle: createSarcomere(nameOf),
    climbing: createClimber(nameOf),
  };
  return Object.values(models);
};
const setup = stagedZoom(state, createModels, () => (state.depth = clampDepth(Math.round(state.depth) + 1, STATIONS.length)));
const id = computed(() => STATIONS[Math.round(state.depth)]!);
const station = computed(() => STATION[id.value]);
const steps = computed(() =>
  STATIONS.map((one) => ({ name: t(`sunToMuscle.station.${one}.short`), note: t(`subjects.${STATION[one].subject}`) })),
);
const deeper = computed(() => TOPICS.find(({ id: topic }) => topic === station.value.topic)!);
</script>

<template>
  <TopicPage topic="sunToMuscle">
    <!-- the labels in the scene are drawn once, so another language needs a new scene -->
    <ZoomView
      :key="locale"
      v-model:depth="state.depth"
      class="transition-colors duration-700 motion-reduce:transition-none"
      :class="COLORS[station.subject]"
      :steps="steps"
      :setup="setup"
      :label="t('sunToMuscle.scene', { station: t(`sunToMuscle.station.${id}.name`) })"
      :title="t(`sunToMuscle.station.${id}.name`)"
      :ruler="t('sunToMuscle.stations')"
      :hint="t('sunToMuscle.hint')"
      :next="t('sunToMuscle.next')"
    >
      <LevelText :text="`sunToMuscle.station.${id}`" />
      <div class="flex flex-col gap-1 text-sm">
        <p>{{ t('sunToMuscle.left', { left: n(station.left, { maximumFractionDigits: 0 }), start: n(START) }) }}</p>
        <div class="h-2 rounded bg-neutral-content/25" aria-hidden="true">
          <div
            class="h-full min-w-0.5 rounded bg-glow transition-[width] duration-700 motion-reduce:transition-none"
            :style="{ width: `${(station.left / START) * 100}%` }"
          />
        </div>
      </div>
      <SlButton variant="bare" class="self-start underline" :to="deeper.path">
        {{ t('sunToMuscle.deeper', { topic: t(`topics.${deeper.id}.title`) }) }}
      </SlButton>
    </ZoomView>
    <ClimbCalculator />
  </TopicPage>
</template>
