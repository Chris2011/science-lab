<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import bloodDe from '@/blood/de.json';
import bloodEn from '@/blood/en.json';
import leafDe from '@/leaf/de.json';
import leafEn from '@/leaf/en.json';
import { createTissue } from '@/leaf/leafModel';
import { registerTexts } from '@/shared/i18n/i18n';
import TopicPage from '@/topics/TopicPage.vue';
import ClimbCalculator from './ClimbCalculator.vue';
import { createClimber } from './climbingModel';
import de from './de.json';
import en from './en.json';
import { createSarcomere } from './muscleModel';
import type { NameOf } from './parts';
import PathBar from './PathBar.vue';
import PathView from './PathView.vue';
import { createSugar, createSugaryBlood } from './sugarModel';
import { createSun } from './sunModel';
import { START, STATION } from './sunToMuscle';

// leaf and blood are the models of their topics, so their labels come from there
registerTexts({ en: leafEn, de: leafDe });
registerTexts({ en: bloodEn, de: bloodDe });
registerTexts({ en, de });
const { t, n } = useI18n();

const nameOf: NameOf = (part) => t(`sunToMuscle.part.${part}`);
const createModels = () => ({
  sun: createSun(nameOf),
  leaf: createTissue((part) => t(`leaf.part.${part}`)),
  sugar: createSugar(),
  blood: createSugaryBlood(nameOf, (part) => t(`blood.part.${part}`)),
  muscle: createSarcomere(nameOf),
  climbing: createClimber(nameOf),
});
</script>

<template>
  <TopicPage topic="sunToMuscle">
    <PathView v-slot="{ id }" path="sunToMuscle" :stations="STATION" :create-models="createModels">
      <PathBar
        :share="STATION[id].left / START"
        :text="t('sunToMuscle.left', { left: n(STATION[id].left, { maximumFractionDigits: 0 }), start: n(START) })"
      />
    </PathView>
    <ClimbCalculator />
  </TopicPage>
</template>
