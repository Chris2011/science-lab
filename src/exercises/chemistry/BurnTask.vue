<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { burningAt, HEAT, ZONES } from '@/fire/candle';
import { energyOf, SALTS } from '@/fire/colours';
import fireDe from '@/fire/de.json';
import fireEn from '@/fire/en.json';
import { FUELS } from '@/fire/mixture';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkBurn, choicesOf, makeBurn, RANGE, shareOf } from './burn';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: fireEn, de: fireDe });
const { t, n } = useI18n();
const task = makeBurn(level, seededRandom(seed));
const { job } = task;
const value = ref(task.start);
const picks = choicesOf(job);
const options = computed(() =>
  picks.map((id, i) => ({ value: String(i), label: job.mode === 'zone' ? t(`fire.zone.${id}.name`) : t(`fire.salt.${id}`) })),
);
const chosen = computed({ get: () => String(value.value), set: (next) => (value.value = Number(next)) });
const slider = computed(() => (job.mode === 'zone' || job.mode === 'salt' ? null : RANGE[job.mode]));

const degrees = (heat: number) => `${n(heat)} °C`;
const percent = (part: number) => n(part, { style: 'percent' });
const ask = computed(() => {
  switch (job.mode) {
    case 'zone':
      return t('exercises.burn.ask.zone', { heat: degrees(job.celsius) });
    case 'air':
      return t('exercises.burn.ask.air');
    case 'share':
      return t(`exercises.burn.ask.${job.wanted === 'best' ? 'best' : 'window'}`, { fuel: t(`fire.fuel.${job.fuel}`) });
    case 'salt':
      return t('exercises.burn.ask.salt', { length: n(job.length, { maximumFractionDigits: 1 }) });
    default:
      return t('exercises.burn.ask.energy', { length: n(job.length) });
  }
});
const facts = computed(() => {
  if (job.mode === 'zone') {
    return ZONES.map((zone) => ({ id: zone, name: t(`fire.zone.${zone}.name`), text: degrees(HEAT[zone]) }));
  }
  if (job.mode === 'share') {
    const { low, high, best } = FUELS[job.fuel];
    return [{ id: 'window', text: `${n(low)} – ${n(high)} %` }, ...(job.wanted === 'best' ? [{ id: 'bestIs', text: `${n(best)} %` }] : [])];
  }
  if (job.mode === 'salt') {
    return picks.map((id) => ({
      id,
      name: t(`fire.salt.${id}`),
      text: SALTS[id as keyof typeof SALTS].lines.map((line) => n(line, { maximumFractionDigits: 1 })).join(', '),
    }));
  }
  if (job.mode === 'air') {
    const burning = burningAt(value.value);
    return [
      { id: 'hottest', text: degrees(burning.hottest) },
      { id: 'soot', text: percent(burning.soot) },
    ];
  }
  return [{ id: 'formula', text: '1240 eV·nm / λ' }];
});
const valueText = computed(() => {
  switch (job.mode) {
    case 'air':
      return percent(value.value / 100);
    case 'share':
      return `${n(shareOf(job.fuel, value.value), { maximumFractionDigits: 1 })} %`;
    default:
      return `${n(value.value, { maximumFractionDigits: 2 })} eV`;
  }
});

defineExpose<TaskView>({ check: () => checkBurn(task, value.value), reveal: () => (value.value = task.solution) });
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-5">
        <SlChoice v-if="options.length" v-model="chosen" :label="t(`exercises.burn.pick.${job.mode}`)" :options="options" />
        <SlRange
          v-else-if="slider"
          v-model="value"
          :label="t(`exercises.burn.value.${job.mode}`)"
          :value-text="valueText"
          v-bind="slider"
        />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ 'name' in fact ? fact.name : t(`exercises.burn.${fact.id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ fact.text }}</dd>
        </template>
        <template v-if="job.mode === 'energy'">
          <dt>{{ t('exercises.burn.sample') }}</dt>
          <dd class="text-right font-bold tabular-nums">589 nm → {{ n(energyOf(589), { maximumFractionDigits: 2 }) }} eV</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
