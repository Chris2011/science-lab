<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import heatDe from '@/heat/de.json';
import heatEn from '@/heat/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkInsulate, fillingsOf, makeInsulate, outcomeOf, RANGE } from './insulate';
import WallPicture from './WallPicture.vue';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: heatEn, de: heatDe });
const { t, n } = useI18n();
const task = makeInsulate(level, seededRandom(seed));
const { job } = task;
const value = ref(task.start);
const picks = fillingsOf(job);
const options = computed(() => picks.map((id, i) => ({ value: String(i), label: t(`heat.filling.${id}`) })));
const chosen = computed({ get: () => String(value.value), set: (next) => (value.value = Number(next)) });
const slider = computed(() => (job.mode === 'filling' ? null : RANGE[job.mode]));

const degrees = (heat: number) => `${n(heat)} °C`;
const uValue = (through: number) => `${n(through, { maximumSignificantDigits: 2 })} W/(m²·K)`;
const ask = computed(() => {
  switch (job.mode) {
    case 'thickness':
      return t('exercises.insulate.ask.thickness', { filling: t(`heat.filling.${job.filling}`), goal: uValue(job.goal) });
    case 'filling':
      return t('exercises.insulate.ask.filling', { centimetres: `${n(job.centimetres)} cm`, goal: uValue(job.goal) });
    case 'watts':
      return t('exercises.insulate.ask.watts', { area: `${n(job.area)} m²` });
    case 'engine':
      return t('exercises.insulate.ask.engine', { goal: n(job.goal, { style: 'percent' }), cold: degrees(job.cold) });
    default:
      return t('exercises.insulate.ask.pump', { goal: n(job.goal, { maximumFractionDigits: 1 }), cold: degrees(job.cold) });
  }
});
const facts = computed(() => {
  if (job.mode === 'watts') {
    return [
      { id: 'filling', text: t(`heat.filling.${job.filling}`) },
      { id: 'thick', text: `${n(job.centimetres)} cm` },
      { id: 'inside', text: degrees(job.inside) },
      { id: 'outside', text: degrees(job.outside) },
    ];
  }
  if (job.mode === 'filling') {
    return picks.map((id, i) => ({ id: `f-${i}`, name: t(`heat.filling.${id}`), text: uValue(outcomeOf(task, i)) }));
  }
  return [];
});
const valueText = computed(() => {
  switch (job.mode) {
    case 'thickness':
      return `${n(value.value, { maximumFractionDigits: 1 })} cm`;
    case 'watts':
      return `${n(value.value)} W`;
    default:
      return degrees(value.value);
  }
});
const picture = computed(() =>
  job.mode === 'thickness'
    ? { filling: job.filling, centimetres: value.value }
    : job.mode === 'watts'
      ? { filling: job.filling, centimetres: job.centimetres }
      : job.mode === 'filling'
        ? { filling: picks[value.value] ?? picks[0]!, centimetres: job.centimetres }
        : null,
);

defineExpose<TaskView>({
  check: () => checkInsulate(task, value.value),
  reveal: () => (value.value = task.solution),
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <WallPicture v-if="picture" v-bind="picture" :label="t('exercises.insulate.scene')" />
      <div class="flex flex-col gap-5">
        <SlChoice v-if="options.length" v-model="chosen" :label="t('exercises.insulate.pick')" :options="options" />
        <SlRange
          v-else-if="slider"
          v-model="value"
          :label="t(`exercises.insulate.value.${job.mode}`)"
          :value-text="valueText"
          v-bind="slider"
        />
        <dl v-if="facts.length" class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
          <template v-for="fact in facts" :key="fact.id">
            <dt>{{ 'name' in fact ? fact.name : t(`exercises.insulate.${fact.id}`) }}</dt>
            <dd class="text-right font-bold tabular-nums">{{ fact.text }}</dd>
          </template>
        </dl>
      </div>
    </div>
  </div>
</template>
