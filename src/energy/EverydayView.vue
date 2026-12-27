<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlChoice } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { EXAMPLES, SOURCES, uses } from './everyday';

/** What the energy of food or of a kilowatt hour could do. */
const { t, n } = useI18n();
const source = ref('chocolate');
const sources = computed(() => SOURCES.map(({ id }) => ({ value: id, label: t(`energy.source.${id}`) })));
const kilojoules = computed(() => SOURCES.find(({ id }) => id === source.value)!.kilojoules);
const results = computed(() => {
  const { lift, lamp, water, car } = uses(kilojoules.value);
  const round = (value: number) => n(value, { maximumSignificantDigits: 2 });
  return [
    { id: 'lift', value: `${round(lift)} m` },
    { id: 'lamp', value: `${round(lamp)} h` },
    { id: 'water', value: `${round(water)} l` },
    { id: 'car', value: `${round(car)} km/h` },
  ];
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <SlChoice v-model="source" :label="t('energy.source.label')" :options="sources" />
    <p class="text-xl">
      {{ t(`energy.source.${source}`) }}: <strong>{{ n(kilojoules) }} kJ</strong>
    </p>
    <dl class="grid gap-px overflow-hidden rounded-box bg-base-300 sm:grid-cols-2" aria-live="polite">
      <div v-for="{ id, value } in results" :key="id" class="flex flex-col-reverse justify-end gap-1 bg-base-200 p-5">
        <dt>{{ t(`energy.use.${id}`, EXAMPLES) }}</dt>
        <dd class="text-4xl font-extrabold">{{ value }}</dd>
      </div>
    </dl>
    <LevelText class="text-lg" text="energy.everyday" />
  </div>
</template>
