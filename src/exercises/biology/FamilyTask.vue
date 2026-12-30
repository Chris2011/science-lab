<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { seededRandom } from '@/shared/random';
import { SlChoice, SlToggle } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkGenes, checkKinds, KINDS, makeFamily, optionsOf } from './family';
import FamilyPicture from './FamilyPicture.vue';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
const { t } = useI18n();
const task = makeFamily(level, seededRandom(seed));
const answers = ref(task.mode === 'genes' ? task.asked.map(() => '') : []);
const possible = reactive({ recessive: false, dominant: false, xRecessive: false, xDominant: false });
const choicesOf = (person: number) =>
  task.mode === 'genes'
    ? optionsOf(task.kind, task.people[person]!.sex).map((value) => {
        const [first, second] = value.split('/');
        return { value, label: second ? t('exercises.family.or', { first: first!, second }) : value };
      })
    : [];

defineExpose<TaskView>({
  check: () =>
    task.mode === 'genes'
      ? checkGenes(task.solution, answers.value)
      : checkKinds(
          task.solution,
          KINDS.filter((kind) => possible[kind]),
        ),
  reveal() {
    if (task.mode === 'genes') {
      answers.value = [...task.solution];
    } else {
      KINDS.forEach((kind) => (possible[kind] = task.solution.includes(kind)));
    }
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t(`exercises.family.ask.${task.mode}`) }}</h2>
    <p v-if="task.mode === 'genes'" class="max-w-prose text-lg">{{ t(`exercises.family.rule.${task.kind}`) }}</p>
    <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <div class="flex min-w-0 flex-col gap-2">
        <FamilyPicture :people="task.people" :asked="task.mode === 'genes' ? task.asked : []" :label="t('exercises.family.scene')" />
        <p class="text-sm">{{ t('exercises.family.legend') }}</p>
      </div>
      <div v-if="task.mode === 'genes'" class="flex flex-col gap-4">
        <div v-for="(person, i) in task.asked" :key="person" class="flex flex-col gap-1">
          <h3 class="font-bold" aria-hidden="true">{{ t('exercises.family.number', { number: person + 1 }) }}</h3>
          <SlChoice v-model="answers[i]!" :label="t('exercises.family.number', { number: person + 1 })" :options="choicesOf(person)" />
        </div>
      </div>
      <div v-else class="flex flex-col gap-4">
        <div v-for="kind in KINDS" :key="kind" class="flex flex-col gap-1">
          <SlToggle v-model="possible[kind]" :label="t(`exercises.family.kind.${kind}`)" />
          <p class="text-sm">{{ t(`exercises.family.rule.${kind}`) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
