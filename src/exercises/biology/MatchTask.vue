<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { CELL_COLORS, css, type Light, type Rgb } from '@/senses/colour';
import ConeCurves from '@/senses/ConeCurves.vue';
import sensesDe from '@/senses/de.json';
import sensesEn from '@/senses/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { answerTo, checkMatch, conesOf, LENGTHS, makeMatch, type Mix, patchOf } from './match';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: sensesEn, de: sensesDe });
const { t, n } = useI18n();
const task = makeMatch(level, seededRandom(seed));
const copy = (mix: Mix): Mix => (mix.kind === 'screen' ? { ...mix, lamps: [...mix.lamps] } : { ...mix });
const state = reactive<{ mix: Mix }>({ mix: copy(task.start) });
const cones = conesOf(task.eye);
const LAMP_NAMES = ['red', 'green', 'blue'] as const;
const FULL = LAMP_NAMES.map((id, i) => ({
  id,
  mix: { kind: 'screen', lamps: LAMP_NAMES.map((_, k) => (k === i ? 100 : 0)) as [number, number, number] } satisfies Mix,
}));

/** The first two levels show the answers at once, later the light is switched on for checking. */
const checked = shallowRef<string>();
const now = computed(() => JSON.stringify(state.mix));
const lit = computed(() => level < 3 || checked.value === now.value);
const percent = (value: number) => n(value / 100, { style: 'percent' });
const bars = computed(() =>
  cones.map((cone) => ({ cone, goal: answerTo(cone, task.goal) * 100, own: lit.value ? answerTo(cone, state.mix) * 100 : undefined })),
);
const patches = computed(() => [
  { id: 'goal', color: css(patchOf(task.eye, task.goal)) },
  { id: 'own', color: lit.value ? css(patchOf(task.eye, state.mix)) : undefined },
]);
const light = computed<Light>(() =>
  state.mix.kind === 'single'
    ? { kind: 'single', length: state.mix.length }
    : { kind: 'screen', lamps: state.mix.lamps.map((lamp) => lamp / 100) as unknown as Rgb },
);
const ask = task.eye !== 'all' ? task.eye : task.goal.kind === 'single' ? 'screen' : 'mix';

defineExpose<TaskView>({
  check() {
    checked.value = now.value;
    return checkMatch(task, state.mix);
  },
  reveal() {
    state.mix = copy(task.solution);
    checked.value = now.value;
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t(`exercises.match.ask.${ask}`) }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-4">
        <div class="grid grid-cols-2 overflow-hidden rounded-box ring-1 ring-base-content/30">
          <div v-for="{ id, color } in patches" :key="id" class="flex flex-col">
            <div class="grid h-28 place-items-center bg-base-200 text-sm" :style="{ background: color }">
              {{ color ? '' : t('exercises.match.dark') }}
            </div>
            <p class="p-2 text-center font-bold">{{ t(`exercises.match.${id}`) }}</p>
          </div>
        </div>
        <p v-if="task.goal.kind === 'single'">
          {{ t('exercises.match.pure', { length: n(task.goal.length), strength: percent(task.goal.strength) }) }}
        </p>
        <ConeCurves :light="light" :cells="cones" />
      </div>
      <div class="flex flex-col gap-5">
        <template v-if="state.mix.kind === 'screen'">
          <SlRange
            v-for="(id, i) in LAMP_NAMES"
            :key="id"
            v-model="state.mix.lamps[i]!"
            :label="t(`senses.lamp.${id}`)"
            :value-text="percent(state.mix.lamps[i]!)"
          />
        </template>
        <template v-else>
          <SlRange
            v-model="state.mix.length"
            :label="t('senses.wavelength')"
            :value-text="`${n(state.mix.length)} nm`"
            :min="LENGTHS.min"
            :max="LENGTHS.max"
          />
          <SlRange v-model="state.mix.strength" :label="t('exercises.match.brightness')" :value-text="percent(state.mix.strength)" />
        </template>
        <table class="w-full" aria-live="polite">
          <caption class="pb-1 text-left font-bold">
            {{
              t('exercises.match.answers')
            }}
          </caption>
          <thead>
            <tr class="text-sm">
              <th class="text-left font-normal">{{ t('exercises.match.cone') }}</th>
              <th class="text-right font-normal">{{ t('exercises.match.goal') }}</th>
              <th class="text-right font-normal">{{ t('exercises.match.own') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="{ cone, goal, own } in bars" :key="cone">
              <tr>
                <th class="pt-2 text-left font-normal">{{ t(`senses.cell.${cone}`) }}</th>
                <td class="text-right font-bold tabular-nums">{{ percent(goal) }}</td>
                <td class="text-right font-bold tabular-nums">{{ own === undefined ? '–' : percent(own) }}</td>
              </tr>
              <tr aria-hidden="true">
                <td colspan="3">
                  <div class="relative h-3 rounded-full bg-neutral">
                    <div class="h-full rounded-full" :style="{ width: `${own ?? 0}%`, background: CELL_COLORS[cone] }" />
                    <div class="absolute -inset-y-1 w-1 -translate-x-1/2 bg-base-content" :style="{ left: `${goal}%` }" />
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
        <table v-if="state.mix.kind === 'screen'" class="w-full text-sm">
          <caption class="pb-1 text-left">
            {{
              t('exercises.match.lamps')
            }}
          </caption>
          <thead>
            <tr>
              <td />
              <th v-for="cone in cones" :key="cone" class="text-right">{{ { long: 'L', middle: 'M', short: 'S' }[cone] }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="{ id, mix } in FULL" :key="id">
              <th class="text-left font-normal">{{ t(`senses.lamp.${id}`) }}</th>
              <td v-for="cone in cones" :key="cone" class="text-right tabular-nums">{{ percent(answerTo(cone, mix) * 100) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
