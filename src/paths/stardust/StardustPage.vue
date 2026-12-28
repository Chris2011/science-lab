<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import bloodDe from '@/blood/de.json';
import bloodEn from '@/blood/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import TopicPage from '@/topics/TopicPage.vue';
import PathBar from '../PathBar.vue';
import PathView from '../PathView.vue';
import de from './de.json';
import { createRustySea, createYoungEarth } from './earthModel';
import en from './en.json';
import { createIronInBlood, createPlant } from './lifeModel';
import OriginCalculator from './OriginCalculator.vue';
import { type NameOf, STATION } from './stardust';
import { createOnion, createStar, createSupernova } from './starModel';

// the haem is the model of the blood topic, so its labels come from there
registerTexts({ en: bloodEn, de: bloodDe });
registerTexts({ en, de });
const { t, n } = useI18n();

const nameOf: NameOf = (part) => t(`stardust.part.${part}`);
const createModels = () => ({
  star: createStar(nameOf),
  onion: createOnion(nameOf),
  supernova: createSupernova(nameOf),
  earth: createYoungEarth(nameOf),
  rust: createRustySea(nameOf),
  plant: createPlant(nameOf),
  blood: createIronInBlood((part) => t(`blood.part.${part}`)),
});
const grams = (value: number) => n(value, { maximumSignificantDigits: value < 10 ? 1 : 2 });
</script>

<template>
  <TopicPage topic="stardust">
    <PathView v-slot="{ id }" path="stardust" :stations="STATION" :create-models="createModels">
      <PathBar :share="STATION[id].iron / 1000" :text="t(`stardust.iron.${id}`, { grams: grams(STATION[id].iron) })" />
    </PathView>
    <OriginCalculator />
  </TopicPage>
</template>
