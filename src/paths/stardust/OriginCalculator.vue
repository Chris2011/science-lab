<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlRange } from '@/shared/ui';
import ResultList from '../ResultList.vue';
import { originOf } from './stardust';

/** Set a body weight and see how much of it comes from stars. */
const { t, n } = useI18n();
const kilograms = ref(70);
const results = computed(() => {
  const { iron, ironAtoms, hydrogen, fromStars } = originOf(kilograms.value);
  const round = (value: number) => n(value, { maximumSignificantDigits: 2 });
  return [
    { text: t('stardust.origin.fromStars'), value: `${round(fromStars)} kg` },
    { text: t('stardust.origin.hydrogen'), value: `${round(hydrogen)} kg` },
    { text: t('stardust.origin.iron'), value: `${round(iron)} g` },
    { text: t('stardust.origin.ironAtoms'), value: `${round(ironAtoms / 1e22)} · 10²²` },
  ];
});
</script>

<template>
  <section class="flex flex-col gap-4">
    <h2 class="text-2xl font-bold">{{ t('stardust.origin.title') }}</h2>
    <SlRange
      v-model="kilograms"
      class="max-w-xl"
      :label="t('stardust.origin.weight')"
      :value-text="`${n(kilograms)} kg`"
      :min="40"
      :max="120"
      :step="1"
    />
    <ResultList :results="results" />
    <p class="max-w-prose text-sm">{{ t('stardust.origin.note') }}</p>
  </section>
</template>
