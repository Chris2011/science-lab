<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import ImpulseCurve from './ImpulseCurve.vue';
import { FIBRES, impulse, impulsesIn } from './signal';

const { t, n } = useI18n();
const strength = ref(12);
const twice = ref(false);
const gap = ref(8);
const length = ref(1);

const second = computed(() => (twice.value ? gap.value : undefined));
const moments = computed(() => impulse(strength.value, second.value));
const situation = computed(() => {
  const count = impulsesIn(moments.value);
  if (count === 0) {
    return 'weak';
  }
  if (!twice.value) {
    return 'fires';
  }
  return count === 1 ? 'resting' : 'twice';
});
const arrival = (speed: number) => t('nerves.signal.time', { time: n((length.value / speed) * 1000, { maximumSignificantDigits: 2 }) });
</script>

<template>
  <div class="flex flex-col gap-8">
    <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <ImpulseCurve :moments="moments" :second="second" />
      <div class="flex flex-col gap-5">
        <SlRange v-model="strength" :label="t('nerves.signal.strength')" :value-text="`${n(strength)} µA/cm²`" :min="0" :max="30" />
        <SlToggle v-model="twice" :label="t('nerves.signal.again')" />
        <SlRange v-if="twice" v-model="gap" :label="t('nerves.signal.gap')" :value-text="`${n(gap)} ms`" :min="2" :max="24" />
        <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
          <h2 class="text-2xl font-bold">{{ t(`nerves.signal.${situation}.name`) }}</h2>
          <LevelText class="text-lg" :text="`nerves.signal.${situation}`" />
        </div>
        <p class="text-sm">{{ t('nerves.signal.model') }}</p>
      </div>
    </div>
    <section class="flex max-w-prose flex-col gap-3">
      <h2 class="text-2xl font-bold">{{ t('nerves.way.title') }}</h2>
      <LevelText text="nerves.way.text" />
      <SlRange v-model="length" :label="t('nerves.way.length')" :value-text="`${n(length)} m`" :min="0.1" :max="2" :step="0.1" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 tabular-nums">
        <template v-for="{ id, speed } in FIBRES" :key="id">
          <dt>{{ t(`nerves.way.${id}`, { speed }) }}</dt>
          <dd class="text-right font-bold">{{ arrival(speed) }}</dd>
        </template>
      </dl>
    </section>
  </div>
</template>
