<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import chipsDe from '@/chips/de.json';
import chipsEn from '@/chips/en.json';
import { MATERIALS } from '@/chips/junction';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { BITS, carriersOf, checkChip, choicesOf, costOf, makeChip, PURE, RANGE } from './chip';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: chipsEn, de: chipsDe });
const { t, n } = useI18n();
const task = makeChip(level, seededRandom(seed));
const { job } = task;
const value = ref(task.start);
const picks = choicesOf(job);
const options = computed(() =>
  picks.map((id, i) => ({ value: String(i), label: job.mode === 'material' ? t(`chips.material.${id}`) : t(`chips.gate.${id}`) })),
);
const chosen = computed({ get: () => String(value.value), set: (next) => (value.value = Number(next)) });
const slider = computed(() => (job.mode === 'material' || job.mode === 'gate' ? null : RANGE[job.mode]));

const short = (count: number) => n(count, { notation: 'scientific', maximumFractionDigits: 1 });
const bits = (count: number) => count.toString(2).padStart(BITS, '0');
const onOff = (on: boolean) => t(on ? 'chips.one' : 'chips.zero');
const ask = computed(() => {
  switch (job.mode) {
    case 'doping':
      return t('exercises.chip.ask.doping', { count: `10^${n(job.wanted)}` });
    case 'material':
      return t('exercises.chip.ask.material', { volts: `${n(job.volts, { maximumFractionDigits: 2 })} V` });
    case 'voltage':
      return t('exercises.chip.ask.voltage', { material: t(`chips.material.${job.material}`), current: `${n(job.milliamps)} mA` });
    case 'gate':
      return t('exercises.chip.ask.gate');
    default:
      return t('exercises.chip.ask.add', { first: bits(job.first), second: bits(job.second) });
  }
});
const valueText = computed(() => {
  switch (job.mode) {
    case 'doping':
      return `10^${n(value.value, { maximumFractionDigits: 1 })} / cm³`;
    case 'voltage':
      return `${n(value.value, { maximumFractionDigits: 2 })} V`;
    default:
      return `${bits(Math.max(0, value.value))} = ${n(value.value)}`;
  }
});
const facts = computed(() => {
  if (job.mode === 'doping') {
    return [
      { id: 'pure', text: short(PURE) },
      { id: 'reached', text: short(carriersOf(value.value).electrons) },
    ];
  }
  if (job.mode === 'material') {
    return picks.map((id) => ({
      id,
      name: t(`chips.material.${id}`),
      text: `${n(MATERIALS[id as keyof typeof MATERIALS].gap, { maximumFractionDigits: 2 })} eV`,
    }));
  }
  if (job.mode === 'gate') {
    return [{ id: 'transistors', text: n(costOf(picks[value.value] as never)) }];
  }
  return [];
});

defineExpose<TaskView>({ check: () => checkChip(task, value.value), reveal: () => (value.value = task.solution) });
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-5">
        <SlChoice v-if="options.length" v-model="chosen" :label="t(`exercises.chip.pick.${job.mode}`)" :options="options" />
        <SlRange
          v-else-if="slider"
          v-model="value"
          :label="t(`exercises.chip.value.${job.mode}`)"
          :value-text="valueText"
          v-bind="slider"
        />
        <table v-if="job.mode === 'gate'" class="w-full max-w-xs text-left">
          <thead>
            <tr class="text-sm">
              <th class="font-normal">A</th>
              <th class="font-normal">B</th>
              <th class="font-normal">{{ t('chips.out') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in job.rows" :key="i">
              <td class="tabular-nums">{{ onOff(row.a) }}</td>
              <td class="tabular-nums">{{ onOff(row.b) }}</td>
              <td class="font-bold tabular-nums">{{ onOff(row.out) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ 'name' in fact ? fact.name : t(`exercises.chip.${fact.id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ fact.text }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
