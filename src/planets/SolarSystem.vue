<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { dateOf, daysOf, planetOf, PLANETS, yearOf } from './orbits';
import { solarScene, type SolarState } from './solarScene';

/** The planets on their real orbits, from today on, with facts about the chosen one. */
const { t, n, locale } = useI18n();

const state = reactive<SolarState>({ days: daysOf(new Date()), pace: 10, real: false, selected: 'earth' });
const setup = solarScene(state, (id) => t(`planet.${id}.name`));

const dates = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'long' }));
const date = computed(() => dates.value.format(dateOf(Math.floor(state.days))));
const planet = computed(() => planetOf(state.selected));
const short = (value: number, digits = 1) => n(value, { maximumFractionDigits: digits });
const facts = computed(() => {
  const { orbit, day, diameter, gravity, temperature, moons } = planet.value;
  const year = yearOf(planet.value);
  return [
    { id: 'distance', value: t('planets.au', { value: short(orbit.axis, 2) }) },
    { id: 'year', value: year < 1.5 ? t('planets.days', { value: short(year * 365.25, 0) }) : t('planets.years', { value: short(year) }) },
    { id: 'day', value: day < 100 ? t('planets.hours', { value: short(day) }) : t('planets.days', { value: short(day / 24, 0) }) },
    { id: 'diameter', value: `${n(diameter)} km` },
    { id: 'weight', value: `${short((gravity / planetOf('earth').gravity) * 10)} kg` },
    { id: 'temperature', value: `${n(temperature)} °C` },
    { id: 'moons', value: String(moons) },
  ];
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <!-- the labels in the scene are drawn once, so another language needs a new scene -->
      <SceneView
        :key="locale"
        class="h-[46dvh] min-h-72 rounded-box bg-physics lg:h-[56dvh]"
        :setup="setup"
        :label="t('planets.solarScene')"
      />
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-lg font-bold tabular-nums">{{ date }}</p>
        <SlButton size="sm" @click="state.days = daysOf(new Date())">{{ t('planets.today') }}</SlButton>
      </div>
      <SlRange
        v-model="state.pace"
        :label="t('planets.pace')"
        :value-text="t('planets.perSecond', { days: state.pace })"
        :min="1"
        :max="300"
      />
      <SlToggle v-model="state.real" :label="t('planets.real')" />
    </div>
    <div class="flex flex-col gap-5">
      <ul class="flex flex-wrap gap-2" :aria-label="t('planets.list')">
        <li v-for="{ id, color } in PLANETS" :key="id">
          <SlButton
            size="sm"
            :variant="id === state.selected ? 'primary' : 'default'"
            :aria-pressed="id === state.selected"
            @click="state.selected = id"
          >
            <span class="size-3 rounded-full border border-base-content/40" :style="{ background: color }" />
            {{ t(`planet.${id}.name`) }}
          </SlButton>
        </li>
      </ul>
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`planet.${planet.id}.name`) }}</h2>
        <LevelText class="text-lg" :text="`planet.${planet.id}`" />
      </div>
      <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t border-base-300 pt-4">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ t(`planets.fact.${fact.id}`) }}</dt>
          <dd class="font-bold tabular-nums">{{ fact.value }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
