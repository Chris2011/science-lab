<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import bloodDe from '@/blood/de.json';
import bloodEn from '@/blood/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import TopicPage from '@/topics/TopicPage.vue';
import PathBar from '../PathBar.vue';
import PathView from '../PathView.vue';
import { createCarbonicAcid } from './acidModel';
import { createAir } from './airModel';
import { createAlveolus } from './alveolusModel';
import { MOST, type NameOf, STATION } from './breath';
import BreathCalculator from './BreathCalculator.vue';
import { createBurningCell, createCarrier } from './cellModel';
import de from './de.json';
import en from './en.json';
import { createBreathing } from './lungsModel';

// haemoglobin is the model of the blood topic, so its labels come from there
registerTexts({ en: bloodEn, de: bloodDe });
registerTexts({ en, de });
const { t, n } = useI18n();

const GASES = ['oxygen', 'carbonDioxide'] as const;
const nameOf: NameOf = (part) => t(`breath.part.${part}`);
const createModels = () => ({
  air: createAir(nameOf),
  lungs: createBreathing(nameOf),
  alveolus: createAlveolus(nameOf),
  haemoglobin: createCarrier((part) => t(`blood.part.${part}`)),
  cell: createBurningCell(nameOf),
  acid: createCarbonicAcid(nameOf),
  voice: createBreathing(nameOf, true),
});
const pressure = (value: number) => n(value, { maximumSignificantDigits: value < 1 ? 1 : 3, maximumFractionDigits: 2 });
</script>

<template>
  <TopicPage topic="breath">
    <PathView v-slot="{ id }" path="breath" :stations="STATION" :create-models="createModels">
      <PathBar
        v-for="gas in GASES"
        :key="gas"
        :share="STATION[id][gas] / MOST"
        :text="t(`breath.pressure.${gas}`, { pressure: pressure(STATION[id][gas]) })"
      />
    </PathView>
    <BreathCalculator />
  </TopicPage>
</template>
