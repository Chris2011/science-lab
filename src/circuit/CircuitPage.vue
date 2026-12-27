<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice, SlRange } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import { solve, type Wiring } from './circuit';
import CircuitPicture from './CircuitPicture.vue';
import de from './de.json';
import en from './en.json';

registerTexts({ en, de });
const { t, n } = useI18n();

const voltage = ref(9);
const first = ref(10);
const second = ref(10);
const wiring = ref<Wiring>('series');
const wirings = computed(() => (['series', 'parallel'] as const).map((value) => ({ value, label: t(`circuit.wiring.${value}`) })));
const solution = computed(() => solve({ voltage: voltage.value, lamps: [first.value, second.value], wiring: wiring.value }));
const round = (value: number, unit: string) => `${n(value, { maximumFractionDigits: 2 })} ${unit}`;
</script>

<template>
  <TopicPage topic="circuit">
    <section class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <CircuitPicture
        :solution="solution"
        :wiring="wiring"
        :label="t('circuit.scene', { wiring: t(`circuit.wiring.${wiring}`), current: round(solution.current, 'A') })"
      />
      <div class="flex flex-col gap-5">
        <SlChoice v-model="wiring" :label="t('circuit.wiring.label')" :options="wirings" />
        <SlRange v-model="voltage" :label="t('circuit.voltage')" :value-text="`${voltage} V`" :max="12" />
        <SlRange v-model="first" :label="t('circuit.lamp', { number: 1 })" :value-text="`${first} Ω`" :min="5" :max="50" />
        <SlRange v-model="second" :label="t('circuit.lamp', { number: 2 })" :value-text="`${second} Ω`" :min="5" :max="50" />
        <table class="w-full text-left tabular-nums">
          <thead>
            <tr class="border-b border-base-300">
              <td></td>
              <th class="py-1.5">{{ t('circuit.volts') }}</th>
              <th>{{ t('circuit.amps') }}</th>
              <th>{{ t('circuit.watts') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(lamp, i) in solution.lamps" :key="i" class="border-b border-base-300">
              <th class="py-1.5 font-normal">{{ t('circuit.lampName', { number: i + 1 }) }}</th>
              <td>{{ round(lamp.voltage, 'V') }}</td>
              <td>{{ round(lamp.current, 'A') }}</td>
              <td>{{ round(lamp.power, 'W') }}</td>
            </tr>
          </tbody>
        </table>
        <p>{{ t('circuit.total', { resistance: round(solution.resistance, 'Ω'), current: round(solution.current, 'A') }) }}</p>
      </div>
    </section>
  </TopicPage>
</template>
