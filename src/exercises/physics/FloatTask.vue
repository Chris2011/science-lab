<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import pressureDe from '@/pressure/de.json';
import pressureEn from '@/pressure/en.json';
import { FLUIDS, type MaterialId, MATERIALS } from '@/pressure/floating';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkFloat, makeFloat, outcomeOf, RANGE } from './float';
import FloatPicture from './FloatPicture.vue';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: pressureEn, de: pressureDe });
const { t, n } = useI18n();
const task = makeFloat(level, seededRandom(seed));
const { job } = task;
const value = ref(task.start);

/** The first level shows at once what happens, later that takes a check. */
const checked = shallowRef<number>();
const outcome = computed(() => (level === 1 || checked.value === value.value ? outcomeOf(task, value.value) : undefined));

const percent = (part: number) => n(part / 100, { style: 'percent', maximumFractionDigits: 1 });
const kilos = (mass: number) => `${n(mass)} kg`;
const dense = (name: string, density: number) => t('pressure.option', { name, density: n(density) });
const withDensity = (material: MaterialId) => dense(t(`pressure.material.${material}`), MATERIALS[material]);
const valueText = computed(() => (job.mode === 'raft' || job.mode === 'lift' ? `${n(value.value)} l` : percent(value.value)));

const ask = computed(() => {
  switch (job.mode) {
    case 'hollow':
      return t(`exercises.float.ask.${job.fluid === 'mercury' ? 'mercury' : 'hollow'}`, { below: percent(job.below) });
    case 'raft':
      return t('exercises.float.ask.raft', { below: percent(job.below), load: kilos(job.load) });
    case 'lift':
      return t('exercises.float.ask.lift', {
        load: kilos(job.load),
        material: t(`pressure.material.${job.material}`),
        depth: `${n(job.depth)} m`,
      });
    default:
      return t('exercises.float.ask.crown');
  }
});
const facts = computed(() => {
  if (job.mode === 'crown') {
    return [
      { id: 'dry', text: `${n(job.dry)} g` },
      { id: 'wet', text: `${n(job.wet, { minimumFractionDigits: 1 })} g` },
    ];
  }
  const fluid = job.mode === 'lift' ? 'sea' : job.fluid;
  return [
    { id: 'block', text: withDensity(job.material) },
    { id: 'liquid', text: dense(t(`pressure.fluid.${fluid}`), FLUIDS[fluid]) },
    ...(job.mode === 'hollow' ? [] : [{ id: 'load', text: kilos(job.load) }]),
    ...(job.mode === 'lift' ? [{ id: 'depth', text: `${n(job.depth)} m` }] : []),
  ];
});
const below = computed(() => {
  if (outcome.value === undefined) {
    return t('exercises.float.dark');
  }
  return outcome.value > 100 ? t('exercises.float.sinks') : percent(outcome.value);
});

defineExpose<TaskView>({
  check() {
    checked.value = value.value;
    return checkFloat(task, value.value);
  },
  reveal() {
    checked.value = value.value = task.solution;
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ ask }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <FloatPicture :job="job" :value="value" :outcome="outcome" :label="t(`exercises.float.scene.${job.mode}`)" />
      <div class="flex flex-col gap-5">
        <SlRange v-model="value" :label="t(`exercises.float.value.${job.mode}`)" :value-text="valueText" v-bind="RANGE[job.mode]" />
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
          <template v-for="{ id, text } in facts" :key="id">
            <dt>{{ t(`exercises.float.${id}`) }}</dt>
            <dd class="text-right font-bold tabular-nums">{{ text }}</dd>
          </template>
          <template v-if="job.mode === 'hollow' || job.mode === 'raft'">
            <dt>{{ t('exercises.float.below') }}</dt>
            <dd class="text-right font-bold tabular-nums" aria-live="polite">{{ below }}</dd>
          </template>
        </dl>
      </div>
    </div>
  </div>
</template>
