<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { solve, type Solution } from '@/circuit/circuit';
import CircuitPicture from '@/circuit/CircuitPicture.vue';
import circuitDe from '@/circuit/de.json';
import circuitEn from '@/circuit/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkWire, makeWire, type MeasureId, MEASURES } from './wire';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: circuitEn, de: circuitDe });
const { t, n } = useI18n();
const task = makeWire(level, seededRandom(seed));
const circuit = reactive({ ...task.start, lamps: [...task.start.lamps] as [number, number] });
const solution = computed(() => solve(circuit));
/** Until here the meters show their values at once, later only after checking. */
const LIVE = 2;
const measured = shallowRef<Solution>();
const shown = computed(() => (level <= LIVE ? solution.value : measured.value));
const wirings = computed(() => (['series', 'parallel'] as const).map((value) => ({ value, label: t(`circuit.wiring.${value}`) })));
const amount = (id: MeasureId, value: number) => `${n(value, { maximumSignificantDigits: 3 })} ${MEASURES[id].unit}`;
const has = (knob: (typeof task.free)[number]) => task.free.includes(knob);

defineExpose<TaskView>({
  check() {
    measured.value = solution.value;
    return checkWire(task, circuit);
  },
  reveal: () => Object.assign(circuit, { ...task.solution, lamps: [...task.solution.lamps] }),
});
</script>

<template>
  <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <h2 class="text-2xl font-bold">{{ t('exercises.wire.ask') }}</h2>
      <table class="w-full max-w-lg text-left tabular-nums">
        <thead>
          <tr class="border-b border-base-300">
            <td></td>
            <th class="py-1.5">{{ t('exercises.wire.wanted') }}</th>
            <th>{{ t('exercises.wire.measured') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ id, value } in task.goals" :key="id" class="border-b border-base-300">
            <th class="py-1.5 font-normal">{{ t(`exercises.wire.measure.${id}`) }}</th>
            <td class="text-lg font-bold">{{ amount(id, value) }}</td>
            <td>{{ shown ? amount(id, MEASURES[id].of(shown)) : t('exercises.wire.hidden') }}</td>
          </tr>
        </tbody>
      </table>
      <CircuitPicture :solution="solution" :wiring="circuit.wiring" :label="t('exercises.wire.scene')" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-if="has('wiring')" v-model="circuit.wiring" :label="t('circuit.wiring.label')" :options="wirings" />
      <p v-else>{{ t(`circuit.wiring.${circuit.wiring}`) }}</p>
      <SlRange
        v-if="has('voltage')"
        v-model="circuit.voltage"
        :label="t('circuit.voltage')"
        :value-text="`${circuit.voltage} V`"
        :min="1"
        :max="12"
      />
      <p v-else>{{ t('circuit.voltage') }}: {{ circuit.voltage }} V</p>
      <template v-for="(_, i) in circuit.lamps" :key="i">
        <SlRange
          v-if="has(i === 0 ? 'lamp1' : 'lamp2')"
          v-model="circuit.lamps[i]!"
          :label="t('circuit.lamp', { number: i + 1 })"
          :value-text="`${circuit.lamps[i]} Ω`"
          :min="5"
          :max="50"
        />
        <p v-else>{{ t('circuit.lamp', { number: i + 1 }) }}: {{ circuit.lamps[i] }} Ω</p>
      </template>
      <p class="text-sm">{{ t('exercises.wire.margin') }}</p>
    </div>
  </div>
</template>
