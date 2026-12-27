<script setup lang="ts">
import { usePreferredReducedMotion, useRafFn } from '@vueuse/core';
import { computed, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlButton, SlChoice, SlRange, SlToggle } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import { type Flight, flightOf, STEP, type WorldId, WORLDS } from './throwing';
import ThrowPicture from './ThrowPicture.vue';

registerTexts({ en, de });
const { t, n } = useI18n();
const reduced = usePreferredReducedMotion();

const speed = ref(15);
const angle = ref(45);
const world = ref<WorldId>('earth');
const withAir = ref(false);
const worlds = computed(() => (Object.keys(WORLDS) as WorldId[]).map((value) => ({ value, label: t(`motion.world.${value}`) })));

const planned = computed(() => flightOf({ speed: speed.value, angle: angle.value, world: world.value, withAir: withAir.value }));
const flight = shallowRef<Flight>(planned.value);
const earlier = shallowRef<Flight[]>([]);
const seconds = ref(0);
const thrown = ref(false);

const KEPT = 4;
/** Long flights (Moon) run in fast motion, or nobody would wait for them. */
const LONGEST = 4;
const pace = computed(() => Math.max(1, flight.value.duration / LONGEST));
const { pause, resume } = useRafFn(
  ({ delta }) => {
    seconds.value = Math.min(flight.value.duration, seconds.value + (Math.min(delta, 100) / 1000) * pace.value);
    if (seconds.value >= flight.value.duration) {
      pause();
    }
  },
  { immediate: false },
);

function throwBall() {
  if (thrown.value) {
    earlier.value = [flight.value, ...earlier.value].slice(0, KEPT);
  }
  flight.value = planned.value;
  thrown.value = true;
  seconds.value = reduced.value === 'reduce' ? flight.value.duration : 0;
  resume();
}

const step = computed(() => (seconds.value >= flight.value.duration ? flight.value.points.length - 1 : Math.floor(seconds.value / STEP)));
const meters = (value: number) => `${n(value, { maximumFractionDigits: 1 })} m`;
const results = computed(() => {
  const { distance, height, duration } = planned.value;
  return [
    { id: 'distance', value: meters(distance) },
    { id: 'height', value: meters(height) },
    { id: 'duration', value: `${n(duration, { maximumFractionDigits: 1 })} s` },
  ];
});
</script>

<template>
  <TopicPage topic="motion">
    <section class="flex flex-col gap-5">
      <ThrowPicture
        :flight="flight"
        :step="thrown ? step : 0"
        :earlier="earlier"
        :label="t('motion.scene', { distance: meters(flight.distance), height: meters(flight.height) })"
      />
      <div class="grid items-start gap-6 md:grid-cols-2">
        <div class="flex flex-col gap-5">
          <SlChoice v-model="world" :label="t('motion.where')" :options="worlds" />
          <SlRange
            v-model="speed"
            :label="t('motion.speed')"
            :value-text="`${speed} m/s (${Math.round(speed * 3.6)} km/h)`"
            :min="1"
            :max="40"
          />
          <SlRange v-model="angle" :label="t('motion.angle')" :value-text="`${angle}°`" :min="5" :max="90" />
          <SlToggle v-model="withAir" :label="t('motion.air')" />
        </div>
        <div class="flex flex-col items-start gap-4">
          <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-lg">
            <template v-for="result in results" :key="result.id">
              <dt>{{ t(`motion.${result.id}`) }}</dt>
              <dd class="font-bold tabular-nums">{{ result.value }}</dd>
            </template>
          </dl>
          <div class="flex flex-wrap gap-2">
            <SlButton variant="primary" @click="throwBall">{{ t('motion.throw') }}</SlButton>
            <SlButton variant="ghost" :disabled="earlier.length === 0" @click="earlier = []">{{ t('motion.clear') }}</SlButton>
          </div>
          <p class="min-h-6 text-sm">{{ thrown && pace > 1 ? t('motion.fast', { factor: n(pace, { maximumFractionDigits: 1 }) }) : '' }}</p>
        </div>
      </div>
    </section>
  </TopicPage>
</template>
