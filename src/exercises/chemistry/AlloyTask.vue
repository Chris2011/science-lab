<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { METALS } from '@/metals/bending';
import metalsDe from '@/metals/de.json';
import metalsEn from '@/metals/en.json';
import { PLACES } from '@/metals/rusting';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkAlloy, choicesOf, loadOf, makeAlloy, RANGE, ZINC_COAT } from './alloy';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: metalsEn, de: metalsDe });
const { t, n } = useI18n();
const task = makeAlloy(level, seededRandom(seed));
const { job } = task;
const value = ref(task.start);
const picks = choicesOf(job);
const options = computed(() =>
  picks.map((id, i) => ({ value: String(i), label: job.mode === 'carry' ? t(`metals.metal.${id}`) : t(`metals.coat.${id}`) })),
);
const chosen = computed({ get: () => String(value.value), set: (next) => (value.value = Number(next)) });
const slider = computed(() => (job.mode === 'eaten' || job.mode === 'coat' || job.mode === 'bend' ? RANGE[job.mode] : null));
const mpa = (load: number) => `${n(Math.round(load))} MPa`;
/** The place as it reads inside a sentence, with its span of years. */
const spot = (place: string, years: number, after = false) => ({
  place: t(`metals.placeInside.${place}`),
  years: t(after ? 'metals.yearsAfter' : 'metals.years', { count: n(years) }),
});
const micro = (length: number) => `${n(Math.round(length))} µm`;

const ask = computed(() => {
  switch (job.mode) {
    case 'carry':
      return t('exercises.alloy.ask.carry', { kilos: `${n(job.kilos)} kg`, load: mpa(loadOf(job.kilos)) });
    case 'bend':
      return t('exercises.alloy.ask.bend', { metal: t(`metals.metalInside.${job.metal}`) });
    case 'eaten':
      return t('exercises.alloy.ask.eaten', spot(job.place, job.years, true));
    case 'coat':
      return t('exercises.alloy.ask.coat', spot(job.place, job.years));
    default:
      return t('exercises.alloy.ask.choose', spot(job.place, job.years));
  }
});
const facts = computed(() => {
  if (job.mode === 'bend') {
    return [{ id: 'yields', text: mpa(METALS[job.metal].yields) }];
  }
  if (job.mode === 'eaten' || job.mode === 'coat' || job.mode === 'choose') {
    return [
      { id: 'firstYear', text: micro(PLACES[job.place].steel) },
      { id: 'zincYear', text: micro(PLACES[job.place].zinc) },
      ...(job.mode === 'choose' ? [{ id: 'coatThick', text: micro(ZINC_COAT) }] : []),
    ];
  }
  return picks.map((id, i) => ({ id: `metal-${i}`, name: t(`metals.metal.${id}`), text: mpa(METALS[id as keyof typeof METALS].yields) }));
});
const valueText = computed(() => (job.mode === 'bend' ? mpa(value.value) : micro(value.value)));

defineExpose<TaskView>({
  check: () => checkAlloy(task, value.value),
  reveal: () => (value.value = task.solution),
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-5">
        <SlChoice v-if="options.length" v-model="chosen" :label="t(`exercises.alloy.pick.${job.mode}`)" :options="options" />
        <SlRange
          v-else-if="slider"
          v-model="value"
          :label="t(`exercises.alloy.value.${job.mode}`)"
          :value-text="valueText"
          v-bind="slider"
        />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ 'name' in fact ? fact.name : t(`exercises.alloy.${fact.id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ fact.text }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
