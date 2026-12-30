<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import planetsDe from '@/planets/de.json';
import planetsEn from '@/planets/en.json';
import { type Outcome, outcomeOf } from '@/planets/launch';
import { type FlightState, launchScene } from '@/planets/launchScene';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkOrbit, type GoalId, makeOrbit, SPEED, STAR } from './orbit';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: planetsEn, de: planetsDe });
const { t, n } = useI18n();
const task = makeOrbit(level, seededRandom(seed));
const planned = reactive({ ...task.start });
/** The planet in the picture: it flies as it was launched last, not as the sliders stand. */
const state = reactive<FlightState>({ launch: { ...task.start }, round: 0, distance: 1, speed: task.start.speed, years: 0, flying: true });
const flown = shallowRef<Outcome>();
const setup = launchScene(state);
const amount = (id: GoalId, value: number) =>
  t(id === 'year' ? 'planets.years' : 'planets.au', { value: n(value, { maximumSignificantDigits: 3 }) });
const suns = computed(() => t('planets.suns', { value: n(planned.star, { maximumFractionDigits: 1 }) }));

defineExpose<TaskView>({
  check() {
    state.launch = { ...planned };
    state.round += 1;
    flown.value = outcomeOf(planned);
    return checkOrbit(task, planned);
  },
  reveal: () => Object.assign(planned, task.solution),
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t(`exercises.orbit.ask.${level === 1 ? 'circle' : task.star ? 'star' : 'way'}`) }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView
        class="h-[40dvh] min-h-72 rounded-box bg-physics lg:h-[56dvh]"
        :setup="setup"
        :label="t('planets.launchScene', { outcome: flown ? t(`planets.outcome.${flown.kind}.name`) : '–' })"
      />
      <div class="flex flex-col gap-5">
        <table class="w-full text-left tabular-nums">
          <thead>
            <tr class="border-b border-base-300">
              <td></td>
              <th class="py-1.5">{{ t('exercises.orbit.wanted') }}</th>
              <th>{{ t('exercises.orbit.flown') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="{ id, value } in task.goals" :key="id" class="border-b border-base-300">
              <th class="py-1.5 font-normal">{{ t(`exercises.orbit.goal.${id}`) }}</th>
              <td class="text-lg font-bold">{{ amount(id, value) }}</td>
              <td>{{ flown && 'year' in flown ? amount(id, flown[id]) : '–' }}</td>
            </tr>
          </tbody>
        </table>
        <SlRange
          v-model="planned.speed"
          :label="t('planets.launchSpeed')"
          :value-text="`${n(planned.speed, { minimumFractionDigits: 1 })} km/s`"
          v-bind="SPEED"
        />
        <SlRange v-if="task.star" v-model="planned.star" :label="t('planets.star')" :value-text="suns" v-bind="STAR" />
        <p v-else>
          {{ t('planets.star') }}: <strong>{{ suns }}</strong>
        </p>
        <p class="text-sm">{{ t('exercises.orbit.facts') }}</p>
      </div>
    </div>
  </div>
</template>
