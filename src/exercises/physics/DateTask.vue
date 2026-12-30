<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import radioactivityDe from '@/radioactivity/de.json';
import radioactivityEn from '@/radioactivity/en.json';
import { type NuclideId, NUCLIDES } from '@/radioactivity/decay';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlRange, SlSelect } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkDate, makeDate, MOST_HALVES, NUCLIDE_IDS, STEP } from './date';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: radioactivityEn, de: radioactivityDe });
const { t, n } = useI18n();
const task = makeDate(level, seededRandom(seed));
const { finding } = task;
const dating = reactive({ ...task.start });
const time = (nuclide: NuclideId, halves: number) => {
  const { half, unit } = NUCLIDES[nuclide];
  return t(`radioactivity.unit.${unit}`, { value: n(halves * half, { maximumSignificantDigits: 3 }) });
};
const nameOf = (nuclide: NuclideId) => t(`radioactivity.nuclide.${nuclide}.name`);
const nuclides = computed(() => NUCLIDE_IDS.map((value) => ({ value, label: nameOf(value) })));
const share = computed(() => 2 ** -dating.halves);
/** Until here the curve can be read, later one has to calculate. */
const READABLE = 2;

const facts = computed(() => {
  if (finding.mode === 'clicks') {
    const clicks = (value: number) => t('exercises.date.clicks', { count: n(value) });
    return [
      { id: 'fresh', name: t(`exercises.date.fresh.${finding.thing}`), value: clicks(finding.fresh) },
      { id: 'now', name: t(`exercises.date.found.${finding.thing}`), value: clicks(finding.now) },
      ...(finding.background ? [{ id: 'background', name: t('exercises.date.background'), value: clicks(finding.background) }] : []),
    ];
  }
  if (finding.mode === 'lead') {
    return [{ id: 'lead', name: t('exercises.date.lead'), value: n(finding.ratio) }];
  }
  return NUCLIDE_IDS.map((id) => ({
    id,
    name: t('exercises.date.left', { name: nameOf(id), half: time(id, 1) }),
    value: n(finding.left[id], { style: 'percent', maximumFractionDigits: 1 }),
  }));
});

const [LEFT, TOP, WIDTH, HEIGHT] = [18, 5, 126, 62];
const x = (halves: number) => LEFT + (halves / MOST_HALVES) * WIDTH;
const y = (left: number) => TOP + (1 - left) * HEIGHT;
const curve = Array.from({ length: 61 }, (_, i) => `${x(i / 10).toFixed(1)},${y(2 ** (-i / 10)).toFixed(1)}`).join(' ');

defineExpose<TaskView>({ check: () => checkDate(task, dating), reveal: () => Object.assign(dating, task.solution) });
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t(`exercises.date.ask.${finding.mode}`) }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-4">
        <dl class="grid grid-cols-[1fr_auto]">
          <template v-for="{ id, name, value } in facts" :key="id">
            <dt class="border-b border-base-300 py-1.5">{{ name }}</dt>
            <dd class="border-b border-base-300 py-1.5 pl-6 text-right text-lg font-bold tabular-nums">{{ value }}</dd>
          </template>
        </dl>
        <svg viewBox="0 0 150 84" role="img" class="w-full text-base-content" :aria-label="t('exercises.date.curve')">
          <g v-for="mark in level <= READABLE ? [0, 0.125, 0.25, 0.5, 0.75, 1] : [0, 1]" :key="mark">
            <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
            <text :x="LEFT - 2" :y="y(mark) + 1.6" font-size="4.4" text-anchor="end" fill="currentColor">
              {{ n(mark, { style: 'percent', maximumFractionDigits: 1 }) }}
            </text>
          </g>
          <text
            v-for="mark in 7"
            :key="mark"
            :x="x(mark - 1)"
            :y="TOP + HEIGHT + 6"
            font-size="4.4"
            text-anchor="middle"
            fill="currentColor"
          >
            {{ mark - 1 }}
          </text>
          <text :x="LEFT + WIDTH" :y="TOP + HEIGHT + 13" font-size="4.4" text-anchor="end" fill="currentColor">
            {{ t('radioactivity.halves') }}
          </text>
          <polyline :points="curve" fill="none" class="stroke-primary" stroke-width="1" />
          <circle :cx="x(dating.halves)" :cy="y(share)" r="2.4" class="fill-primary stroke-base-100" stroke-width="0.8" />
        </svg>
      </div>
      <div class="flex flex-col gap-5">
        <SlSelect v-if="task.choice" v-model="dating.nuclide" class="self-start" :label="t('exercises.date.nuclide')" :options="nuclides" />
        <p v-else class="text-lg font-bold">{{ nameOf(dating.nuclide) }}</p>
        <p>{{ t('radioactivity.half', { time: time(dating.nuclide, 1) }) }}</p>
        <SlRange
          v-model="dating.halves"
          :label="t('exercises.date.age')"
          :value-text="time(dating.nuclide, dating.halves)"
          :max="MOST_HALVES"
          :step="STEP"
        />
        <p v-if="level === 1" aria-live="polite">
          {{ t('exercises.date.share', { share: n(share, { style: 'percent', maximumFractionDigits: 1 }) }) }}
        </p>
      </div>
    </div>
  </div>
</template>
