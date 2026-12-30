<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlSelect, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { addNumbers, addingCosts, answerOf, type GateId, GATES, MOORE, SIMPLE, transistorsIn, TRANSISTORS } from './gates';

const { t, n } = useI18n();
const state = reactive<{ gate: GateId; a: boolean; b: boolean; first: number; second: number }>({
  gate: 'nand',
  a: true,
  b: false,
  first: 9,
  second: 5,
});
const gates = computed(() => GATES.map((value) => ({ value, label: t(`chips.gate.${value}`) })));
const answer = computed(() => answerOf(state.gate, state.a, state.b));
const needsTwo = computed(() => state.gate !== 'not');
const table = computed(() =>
  (needsTwo.value
    ? [
        [false, false],
        [false, true],
        [true, false],
        [true, true],
      ]
    : [
        [false, false],
        [true, false],
      ]
  ).map(([a, b]) => ({ a: a!, b: b!, out: answerOf(state.gate, a!, b!) })),
);
const sum = computed(() => addNumbers(state.first, state.second, 4));
const bits = (value: number) => value.toString(2).padStart(4, '0');
const onOff = (value: boolean) => t(value ? 'chips.one' : 'chips.zero');
const years = [1971, 1991, 2011, 2025];
const count = (value: number) => n(value, { notation: 'scientific', maximumFractionDigits: 1 });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <svg
        viewBox="0 0 150 70"
        role="img"
        class="w-full rounded-box bg-neutral text-neutral-content"
        data-theme="science-lab-dark"
        :aria-label="t('chips.gatePicture')"
      >
        <path d="M52,16 H84 A20,19 0 0 1 84,54 H52 Z" fill="none" stroke="currentColor" stroke-width="2" />
        <circle
          v-if="['not', 'nand', 'nor'].includes(state.gate)"
          cx="108"
          cy="35"
          r="3.4"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
        <line
          x1="18"
          :y1="needsTwo ? 26 : 35"
          x2="52"
          :y2="needsTwo ? 26 : 35"
          :class="state.a ? 'stroke-success' : 'stroke-base-content'"
          stroke-width="2.4"
        />
        <line
          v-if="needsTwo"
          x1="18"
          y1="44"
          x2="52"
          y2="44"
          :class="state.b ? 'stroke-success' : 'stroke-base-content'"
          stroke-width="2.4"
        />
        <line x1="112" y1="35" x2="142" y2="35" :class="answer ? 'stroke-success' : 'stroke-base-content'" stroke-width="2.4" />
        <text x="68" y="38" font-size="7" font-weight="700" text-anchor="middle" fill="currentColor">
          {{ t(`chips.gate.${state.gate}`) }}
        </text>
        <text x="8" :y="needsTwo ? 28 : 37" font-size="5.4" fill="currentColor">{{ onOff(state.a) }}</text>
        <text v-if="needsTwo" x="8" y="46" font-size="5.4" fill="currentColor">{{ onOff(state.b) }}</text>
        <text x="146" y="37" font-size="5.4" text-anchor="end" fill="currentColor">{{ onOff(answer) }}</text>
      </svg>
      <table class="w-full max-w-sm text-left">
        <thead>
          <tr class="text-sm">
            <th class="font-normal">A</th>
            <th v-if="needsTwo" class="font-normal">B</th>
            <th class="font-normal">{{ t('chips.out') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in table" :key="i" :class="row.a === state.a && (!needsTwo || row.b === state.b) && 'font-bold'">
            <td class="tabular-nums">{{ onOff(row.a) }}</td>
            <td v-if="needsTwo" class="tabular-nums">{{ onOff(row.b) }}</td>
            <td class="tabular-nums">{{ onOff(row.out) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.gate" class="self-start" :label="t('chips.gate.label')" :options="gates" />
      <div class="flex flex-wrap gap-6">
        <SlToggle v-model="state.a" label="A" />
        <SlToggle v-if="needsTwo" v-model="state.b" label="B" />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('chips.needsTransistors') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(TRANSISTORS[state.gate]) }}</dd>
        <dt>{{ t('chips.adder') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ bits(state.first) }} + {{ bits(state.second) }} = {{ bits(sum.sum) }}</dd>
        <dt>{{ t('chips.addingCosts') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(addingCosts(4)) }}</dd>
      </dl>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm">
        <template v-for="year in years" :key="year">
          <dt>{{ n(year) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ count(transistorsIn(year)) }}</dd>
        </template>
      </dl>
      <p class="text-sm">{{ t('chips.moore', { years: n(MOORE.doubles) }) }}</p>
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">
          {{ t(`chips.logic.${SIMPLE.includes(state.gate) && state.gate !== 'not' ? 'universal' : answer ? 'on' : 'off'}.name`) }}
        </h2>
        <LevelText
          class="text-lg"
          :text="`chips.logic.${SIMPLE.includes(state.gate) && state.gate !== 'not' ? 'universal' : answer ? 'on' : 'off'}`"
        />
      </div>
      <LevelText text="chips.logic.about" />
    </div>
  </div>
</template>
