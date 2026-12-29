<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type PlaceId, PLACES, speedUp, strongShare } from './arrhenius';

const { t, n } = useI18n();
const [FROM, TO] = [-20, 100];
const state = reactive({ celsius: 5, barrier: 50 });
const factor = computed(() => speedUp(state.barrier, state.celsius));
const digits = { maximumSignificantDigits: 2 } as const;
const result = computed(() => {
  if (state.celsius === PLACES.room) {
    return t('rates.tempo.same');
  }
  return factor.value > 1
    ? t('rates.tempo.faster', { factor: n(factor.value, digits) })
    : t('rates.tempo.slower', { factor: n(1 / factor.value, digits) });
});
const one = computed(() => 1 / strongShare(state.barrier, state.celsius));
const superscript = (value: number) => [...String(value)].map((digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]).join('');
/** Written as a power of ten, because the numbers get longer than anybody can read. */
const oneIn = computed(() => (one.value < 1e6 ? n(one.value, digits) : `10${superscript(Math.round(Math.log10(one.value)))}`));
const ten = computed(() => n(speedUp(state.barrier, PLACES.room + 10), digits));

const LEFT = 22;
const TOP = 4;
const WIDTH = 119;
const HEIGHT = 74;
/** Powers of ten of the factor. */
const [LOW, HIGH] = [-3, 4];
const x = (celsius: number) => LEFT + ((celsius - FROM) / (TO - FROM)) * WIDTH;
const y = (times: number) => TOP + ((HIGH - Math.log10(times)) / (HIGH - LOW)) * HEIGHT;
const curve = computed(() =>
  Array.from({ length: 61 }, (_, i) => FROM + ((TO - FROM) * i) / 60)
    .map((celsius) => `${x(celsius).toFixed(2)},${y(speedUp(state.barrier, celsius)).toFixed(2)}`)
    .join(' '),
);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <svg viewBox="0 0 150 90" role="img" class="w-full self-start text-base-content" :aria-label="t('rates.tempo.curve')">
      <g v-for="mark in [0.01, 1, 100, 10000]" :key="mark">
        <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(mark)" :y2="y(mark)" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
        <text :x="LEFT - 2" :y="y(mark) + 1.6" font-size="4.4" text-anchor="end" fill="currentColor">× {{ n(mark) }}</text>
      </g>
      <text
        v-for="mark in [-20, 20, 60, 100]"
        :key="mark"
        :x="x(mark)"
        :y="TOP + HEIGHT + 7"
        font-size="4.4"
        text-anchor="middle"
        fill="currentColor"
      >
        {{ n(mark) }} °C
      </text>
      <polyline :points="curve" fill="none" class="stroke-primary" stroke-width="1.2" stroke-linejoin="round" />
      <circle :cx="x(state.celsius)" :cy="y(factor)" r="2.6" class="fill-warning stroke-base-100" stroke-width="0.8" />
    </svg>
    <div class="flex flex-col gap-5">
      <SlRange v-model="state.celsius" :label="t('rates.temperature')" :value-text="`${n(state.celsius)} °C`" :min="FROM" :max="TO" />
      <div class="flex flex-wrap gap-2" role="group" :aria-label="t('rates.place.label')">
        <SlButton v-for="(celsius, place) in PLACES" :key="place" size="sm" @click="state.celsius = celsius">
          {{ t(`rates.place.${place satisfies PlaceId}`) }}
        </SlButton>
      </div>
      <SlRange
        v-model="state.barrier"
        :label="t('rates.hill.barrier')"
        :value-text="`${n(state.barrier)} kJ/mol`"
        :min="20"
        :max="100"
        :step="5"
      />
      <p class="text-3xl font-extrabold" aria-live="polite">{{ result }}</p>
      <p>{{ t('rates.tempo.one', { count: oneIn }) }}</p>
      <p>{{ t('rates.tempo.ten', { factor: ten }) }}</p>
      <LevelText class="text-lg" text="rates.tempo.about" />
    </div>
  </div>
</template>
