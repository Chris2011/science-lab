<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { seededRandom } from '@/shared/random';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import type { Level, TaskView } from '../exercises';
import { checkWeb, makeWeb, run, scaleOf, SHEEP_EATS } from './web';
import WebCurves from './WebCurves.vue';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
const { t, n } = useI18n();
const task = makeWeb(level, seededRandom(seed));
const numbers = ref([...task.start]);
const states = shallowRef<number[][]>();
const percent = (share: number) => n(share, { style: 'percent' });
const nameOf = (i: number) => t(`exercises.web.animal.${task.chain[i]!.id}`);
const names = computed(() => [t('exercises.web.plants'), ...task.chain.map((_, i) => nameOf(i))]);
const facts = computed(() =>
  task.chain.flatMap(({ eats, young }, i) => [
    i === 0
      ? t('exercises.web.eatsPlants', { name: nameOf(0), amount: n(eats) })
      : t('exercises.web.eatsAnimals', { name: nameOf(i), amount: n(eats), food: nameOf(i - 1) }),
    ...(i < task.chain.length - 1 ? [t('exercises.web.young', { name: nameOf(i), count: n(young) })] : []),
  ]),
);

defineExpose<TaskView>({
  check() {
    states.value = run(task, numbers.value);
    return checkWeb(task, numbers.value);
  },
  reveal() {
    numbers.value = [...task.solution];
    states.value = run(task, numbers.value);
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t('exercises.web.ask') }}</h2>
    <p class="max-w-prose">{{ t('exercises.web.band', { low: percent(task.band[0]), high: percent(task.band[1]) }) }}</p>
    <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <WebCurves :states="states" :names="names" :band="task.band" />
      <div class="flex flex-col gap-5">
        <ul class="flex list-disc flex-col gap-1 pl-5">
          <li>{{ t('exercises.web.grow', { amount: n(task.plants) }) }}</li>
          <li v-if="task.sheep">{{ t('exercises.web.sheep', { count: task.sheep, amount: n(SHEEP_EATS) }) }}</li>
          <li v-for="fact in facts" :key="fact">{{ fact }}</li>
        </ul>
        <template v-for="(animal, i) in task.chain" :key="animal.id">
          <SlRange
            v-if="task.free.includes(i)"
            v-model="numbers[i]!"
            :label="nameOf(i)"
            :value-text="n(numbers[i]!)"
            :min="scaleOf(animal).step"
            :max="scaleOf(animal).max"
            :step="scaleOf(animal).step"
          />
          <p v-else>
            {{ nameOf(i) }}: <strong>{{ n(numbers[i]!) }}</strong>
          </p>
        </template>
      </div>
    </div>
    <LevelText class="max-w-prose" text="exercises.web.about" />
    <p class="max-w-prose text-sm">{{ t('exercises.web.model') }}</p>
  </div>
</template>
