<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { flightOf, gammaOf, SPEEDS, type TargetId, TARGETS } from './relativity';

const { t, n } = useI18n();
const target = ref<TargetId>('proxima');
const chosen = ref(6);
const targets = computed(() =>
  (Object.keys(TARGETS) as TargetId[]).map((value) => ({
    value,
    label: t(`relativity.target.${value}`),
  })),
);
const beta = computed(() => SPEEDS[chosen.value]!);
const flight = computed(() => flightOf(TARGETS[target.value], beta.value));
const speed = computed(() =>
  t('relativity.ofLight', {
    percent: n(beta.value * 100, { maximumSignificantDigits: 8 }),
  }),
);
const number = (value: number) => n(value, { maximumSignificantDigits: 3 });

/** Years, or days and hours when it is short. */
function duration(years: number) {
  const days = years * 365.25;
  if (years >= 1) {
    return t('relativity.years', { value: number(years) });
  }
  return days >= 2 ? t('relativity.days', { value: number(days) }) : t('relativity.hours', { value: number(days * 24) });
}
const LEFT = 12;
const LENGTH = 176;
const shrunk = computed(() => LENGTH / gammaOf(beta.value));
const bars = computed(() => [
  { id: 'earth', value: flight.value.earth },
  { id: 'board', value: flight.value.board },
]);
</script>

<template>
  <div class="flex flex-col gap-6">
    <SlChoice v-model="target" :label="t('relativity.target.label')" :options="targets" />
    <div class="grid gap-8 lg:grid-cols-[3fr_2fr]">
      <div class="flex flex-col gap-6">
        <svg viewBox="0 0 200 78" role="img" class="w-full rounded-box bg-physics text-white" :aria-label="t('relativity.wayPicture')">
          <g v-for="(length, i) in [LENGTH, shrunk]" :key="i" :transform="`translate(${LEFT} ${24 + i * 36})`">
            <text x="0" y="-12" font-size="6" fill="currentColor">
              {{
                t(i === 0 ? 'relativity.wayEarth' : 'relativity.wayBoard', {
                  way: number(i === 0 ? TARGETS[target] : flight.way),
                })
              }}
            </text>
            <line x1="0" y1="0" :x2="length" y2="0" stroke="currentColor" stroke-width="0.8" stroke-dasharray="2 1.6" />
            <circle cx="0" cy="0" r="4" fill="deepskyblue" />
            <!-- whatever moves past is shortened: the rocket for the Earth, the star for the crew -->
            <ellipse :cx="length" cy="0" :rx="i === 0 ? 5 : Math.max(0.5, 5 / gammaOf(beta))" ry="5" fill="gold" />
            <path
              :transform="`translate(${i === 0 ? length * 0.45 : Math.max(6, length * 0.45)} 0) scale(${i === 0 ? Math.max(0.12, 1 / gammaOf(beta)) : 1} 1)`"
              d="M-7,-2.6 L3,-2.6 Q8,-1.6 9,0 Q8,1.6 3,2.6 L-7,2.6 L-10,5 L-9,0 L-10,-5 Z"
              fill="tomato"
              stroke="white"
              stroke-width="0.4"
            />
          </g>
        </svg>
        <dl class="flex flex-col gap-4">
          <div v-for="{ id, value } in bars" :key="id" class="flex flex-col gap-1">
            <div class="flex items-baseline justify-between gap-3">
              <dt>{{ t(`relativity.time.${id}`) }}</dt>
              <dd class="text-2xl font-extrabold">{{ duration(value) }}</dd>
            </div>
            <div class="h-3 rounded-full bg-base-200">
              <div
                class="h-full min-w-1 rounded-full"
                :class="id === 'earth' ? 'bg-primary' : 'bg-warning'"
                :style="{ width: `${(value / flight.earth) * 100}%` }"
              />
            </div>
          </div>
        </dl>
      </div>
      <div class="flex flex-col gap-5">
        <SlRange v-model="chosen" :label="t('relativity.speed')" :value-text="speed" :max="SPEEDS.length - 1" />
        <p v-if="chosen === 0">{{ t('relativity.probe') }}</p>
        <p v-else-if="chosen === SPEEDS.length - 1">
          {{ t('relativity.collider') }}
        </p>
        <LevelText class="text-lg" text="relativity.travel" />
        <h2 class="text-xl font-bold">{{ t('relativity.twins.name') }}</h2>
        <p aria-live="polite">
          {{
            t('relativity.twins.now', {
              board: duration(flight.board * 2),
              earth: duration(flight.earth * 2),
            })
          }}
        </p>
        <LevelText text="relativity.twins" />
      </div>
    </div>
  </div>
</template>
