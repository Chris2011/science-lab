<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core';
import { computed, onUnmounted, reactive, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import motionDe from '@/motion/de.json';
import motionEn from '@/motion/en.json';
import { type Flight, flightOf, WORLDS } from '@/motion/throwing';
import ThrowPicture from '@/motion/ThrowPicture.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlRange } from '@/shared/ui';
import { checkAim, FASTEST, FLATTEST, makeAim, SLOWEST, STEEPEST } from './aim';
import type { Level, TaskView } from '../exercises';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: motionEn, de: motionDe });
const { t, n } = useI18n();
const reduced = usePreferredReducedMotion();
const task = makeAim(level, seededRandom(seed));
const { goal } = task;
const planned = reactive({ ...task.start });
const flights = shallowRef<Flight[]>([]);
const step = ref(0);
/** Before the first throw the ball lies at the start. */
const LYING: Flight = { points: [{ x: 0, y: 0 }], duration: 0, distance: 0, height: 0 };
const last = computed(() => flights.value[0]);
const meters = (value: number) => `${n(value, { maximumFractionDigits: 1 })} m`;

let frame = 0;
onUnmounted(() => cancelAnimationFrame(frame));
/** Every flight takes a good second, however long it is in reality. */
const SHOWN = 1200;
function animate(end: number) {
  return new Promise<void>((resolve) => {
    const begin = performance.now();
    const draw = () => {
      const share = Math.min(1, (performance.now() - begin) / SHOWN);
      step.value = Math.round(share * end);
      if (share < 1) {
        frame = requestAnimationFrame(draw);
      } else {
        resolve();
      }
    };
    draw();
  });
}

defineExpose<TaskView>({
  async check() {
    const flight = flightOf(planned);
    flights.value = [flight, ...flights.value].slice(0, 5);
    const end = flight.points.length - 1;
    if (reduced.value === 'reduce') {
      step.value = end;
    } else {
      await animate(end);
    }
    return checkAim(goal, flight);
  },
  reveal: () => Object.assign(planned, task.solution),
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t('exercises.aim.ask', { distance: meters(goal.distance), reach: meters(goal.reach) }) }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <ThrowPicture
        :flight="last ?? LYING"
        :step="step"
        :earlier="flights.slice(1)"
        :goal="goal"
        :label="t('exercises.aim.scene', { distance: meters(goal.distance) })"
      />
      <div class="flex flex-col gap-6">
        <div class="flex flex-col gap-5">
          <SlRange
            v-if="task.free.includes('speed')"
            v-model="planned.speed"
            :label="t('exercises.aim.speed')"
            :value-text="`${planned.speed} m/s`"
            :min="SLOWEST"
            :max="FASTEST"
          />
          <SlRange
            v-if="task.free.includes('angle')"
            v-model="planned.angle"
            :label="t('exercises.aim.angle')"
            :value-text="`${planned.angle}°`"
            :min="FLATTEST"
            :max="STEEPEST"
          />
        </div>
        <ul class="flex flex-col gap-1 text-lg">
          <li>{{ t(`motion.world.${task.start.world}`) }}: g = {{ n(WORLDS[task.start.world].gravity) }} m/s²</li>
          <li v-if="!task.free.includes('speed')">{{ t('exercises.aim.speed') }}: {{ task.start.speed }} m/s</li>
          <li v-if="!task.free.includes('angle')">{{ t('exercises.aim.angle') }}: {{ task.start.angle }}°</li>
          <li v-if="goal.wall">{{ t('exercises.aim.wall', { x: meters(goal.wall.x), height: meters(goal.wall.height) }) }}</li>
          <li>{{ t(task.start.withAir ? 'exercises.aim.air' : 'exercises.aim.vacuum') }}</li>
          <li v-if="last && step === last.points.length - 1" aria-live="polite">
            {{ t('exercises.aim.landed', { distance: meters(last.distance) }) }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
