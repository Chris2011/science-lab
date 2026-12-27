<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlRange } from '@/shared/ui';
import ResultList from '../ResultList.vue';
import { breathing } from './breath';

/** Rest for some hours and see how much air that takes. */
const { t, n } = useI18n();
const hours = ref(24);
const results = computed(() => {
  const { breaths, air, oxygen, carbonDioxide } = breathing(hours.value);
  const round = (value: number) => n(value, { maximumSignificantDigits: 2 });
  return [
    { text: t('breath.rest.breaths'), value: round(breaths) },
    { text: t('breath.rest.air'), value: `${round(air)} l` },
    { text: t('breath.rest.oxygen'), value: `${round(oxygen)} l` },
    { text: t('breath.rest.carbonDioxide'), value: `${round(carbonDioxide)} l` },
  ];
});
</script>

<template>
  <section class="flex flex-col gap-4">
    <h2 class="text-2xl font-bold">{{ t('breath.rest.title') }}</h2>
    <SlRange v-model="hours" class="max-w-xl" :label="t('breath.rest.hours')" :value-text="`${n(hours)} h`" :min="1" :max="24" :step="1" />
    <ResultList :results="results" />
    <p class="max-w-prose text-sm">{{ t('breath.rest.note') }}</p>
  </section>
</template>
