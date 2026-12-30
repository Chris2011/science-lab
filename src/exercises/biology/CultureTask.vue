<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import microbesDe from '@/microbes/de.json';
import microbesEn from '@/microbes/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkCulture, FACTS, makeCulture, RANGE, waysOf } from './culture';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: microbesEn, de: microbesDe });
const { t, n } = useI18n();
const task = makeCulture(level, seededRandom(seed));
const { job } = task;
const value = ref(task.start);
const picks = waysOf(job);
const options = computed(() => picks.map((id, i) => ({ value: String(i), label: t(`microbes.way.${id}`) })));
const chosen = computed({ get: () => String(value.value), set: (next) => (value.value = Number(next)) });
const slider = computed(() => (job.mode === 'way' ? null : RANGE[job.mode]));

const power = (count: number) => `10^${n(count, { maximumFractionDigits: 1 })}`;
const hours = (minutes: number) => t('microbes.hours', { count: n(minutes / 60, { maximumFractionDigits: 1 }) });
const ask = computed(() => {
  switch (job.mode) {
    case 'count':
      return t('exercises.culture.ask.count', { time: hours(job.minutes) });
    case 'time':
      return t('exercises.culture.ask.time', { from: power(Math.log10(job.from)), to: power(Math.log10(job.to)) });
    case 'drug':
      return t('exercises.culture.ask.drug');
    case 'way':
      return t('exercises.culture.ask.way', { bug: t(`microbes.bugInside.${job.bug}`) });
    default:
      return t('exercises.culture.ask.spread', {
        rounds: job.rounds === 1 ? t('exercises.culture.rounds.one') : t('exercises.culture.rounds.many', { rounds: n(job.rounds) }),
      });
  }
});
const valueText = computed(() => {
  switch (job.mode) {
    case 'time':
      return t('microbes.minutes', { count: n(value.value) });
    case 'drug':
      return t('microbes.drugValue', { times: n(value.value / 100, { maximumFractionDigits: 1 }) });
    default:
      return power(value.value);
  }
});
const facts = computed(() => [
  { id: 'start', text: n(FACTS.start) },
  { id: 'doubles', text: t('microbes.minutes', { count: n(FACTS.doubles) }) },
  ...(job.mode === 'spread' ? [{ id: 'burst', text: n(FACTS.burst) }] : []),
  ...(job.mode === 'count' || job.mode === 'time' ? [{ id: 'room', text: power(Math.log10(FACTS.room)) }] : []),
]);

defineExpose<TaskView>({ check: () => checkCulture(task, value.value), reveal: () => (value.value = task.solution) });
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-5">
        <SlChoice v-if="options.length" v-model="chosen" :label="t('exercises.culture.pick')" :options="options" />
        <SlRange
          v-else-if="slider"
          v-model="value"
          :label="t(`exercises.culture.value.${job.mode}`)"
          :value-text="valueText"
          v-bind="slider"
        />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ t(`exercises.culture.${fact.id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ fact.text }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
