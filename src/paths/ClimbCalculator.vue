<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { EXAMPLES } from '@/energy/everyday';
import { SlRange } from '@/shared/ui';
import ResultList from './ResultList.vue';
import { climb } from './sunToMuscle';

/** Climb some metres and see what it took, back to the sun. */
const { t, n } = useI18n();
const meters = ref(100);
const results = computed(() => {
  const { work, sugar, carbonDioxide, sunshine } = climb(meters.value);
  const round = (value: number) => n(value, { maximumSignificantDigits: 2 });
  return [
    { text: t('sunToMuscle.climb.work', EXAMPLES), value: `${round(work)} kJ` },
    { text: t('sunToMuscle.climb.sugar'), value: `${round(sugar)} g` },
    { text: t('sunToMuscle.climb.sunshine'), value: sunshine < 60 ? `${round(sunshine)} min` : `${round(sunshine / 60)} h` },
    { text: t('sunToMuscle.climb.carbonDioxide'), value: `${round(carbonDioxide)} g` },
  ];
});
</script>

<template>
  <section class="flex flex-col gap-4">
    <h2 class="text-2xl font-bold">{{ t('sunToMuscle.climb.title') }}</h2>
    <SlRange
      v-model="meters"
      class="max-w-xl"
      :label="t('sunToMuscle.climb.meters')"
      :value-text="`${n(meters)} m`"
      :min="10"
      :max="1000"
      :step="10"
    />
    <ResultList :results="results" />
    <p class="max-w-prose text-sm">{{ t('sunToMuscle.climb.note') }}</p>
  </section>
</template>
