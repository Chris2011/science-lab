<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { EXAMPLES } from '@/energy/everyday';
import { SlRange } from '@/shared/ui';
import { climb } from './sunToMuscle';

/** Climb some metres and see what it took, back to the sun. */
const { t, n } = useI18n();
const meters = ref(100);
const results = computed(() => {
  const { work, sugar, carbonDioxide, sunshine } = climb(meters.value);
  const round = (value: number) => n(value, { maximumSignificantDigits: 2 });
  return [
    { id: 'work', value: `${round(work)} kJ` },
    { id: 'sugar', value: `${round(sugar)} g` },
    { id: 'sunshine', value: sunshine < 60 ? `${round(sunshine)} min` : `${round(sunshine / 60)} h` },
    { id: 'carbonDioxide', value: `${round(carbonDioxide)} g` },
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
    <dl class="grid gap-px overflow-hidden rounded-box bg-base-300 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="{ id, value } in results" :key="id" class="flex flex-col-reverse justify-end gap-1 bg-base-200 p-5">
        <dt>{{ t(`sunToMuscle.climb.${id}`, EXAMPLES) }}</dt>
        <dd class="text-4xl font-extrabold tabular-nums">{{ value }}</dd>
      </div>
    </dl>
    <p class="max-w-prose text-sm">{{ t('sunToMuscle.climb.note') }}</p>
  </section>
</template>
