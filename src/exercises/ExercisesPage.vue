<script setup lang="ts">
import { type Component, computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import NotFoundPage from '@/home/NotFoundPage.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlAlert, SlButton, SlChoice } from '@/shared/ui';
import { type ExerciseId, EXERCISES, SUBJECTS, TOPICS } from '@/topics/topics';
import BreedTask from './biology/BreedTask.vue';
import CultureTask from './biology/CultureTask.vue';
import DoseTask from './biology/DoseTask.vue';
import biologyDe from './biology/de.json';
import DivideTask from './biology/DivideTask.vue';
import biologyEn from './biology/en.json';
import FamilyTask from './biology/FamilyTask.vue';
import GeneTask from './biology/GeneTask.vue';
import MatchTask from './biology/MatchTask.vue';
import WebTask from './biology/WebTask.vue';
import AlloyTask from './chemistry/AlloyTask.vue';
import AtomTask from './chemistry/AtomTask.vue';
import BurnTask from './chemistry/BurnTask.vue';
import BalanceTask from './chemistry/BalanceTask.vue';
import BatteryTask from './chemistry/BatteryTask.vue';
import BuildTask from './chemistry/BuildTask.vue';
import chemistryDe from './chemistry/de.json';
import chemistryEn from './chemistry/en.json';
import MixTask from './chemistry/MixTask.vue';
import ShiftTask from './chemistry/ShiftTask.vue';
import de from './de.json';
import en from './en.json';
import { LEVELS, type TaskView } from './exercises';
import AimTask from './physics/AimTask.vue';
import ChipTask from './physics/ChipTask.vue';
import DateTask from './physics/DateTask.vue';
import physicsDe from './physics/de.json';
import physicsEn from './physics/en.json';
import FloatTask from './physics/FloatTask.vue';
import InsulateTask from './physics/InsulateTask.vue';
import LensTask from './physics/LensTask.vue';
import OrbitTask from './physics/OrbitTask.vue';
import WireTask from './physics/WireTask.vue';
import { ROW, useTraining } from './progress';

registerTexts({ en, de });
registerTexts({ en: chemistryEn, de: chemistryDe });
registerTexts({ en: biologyEn, de: biologyDe });
registerTexts({ en: physicsEn, de: physicsDe });
const { id = 'build' } = defineProps<{ id?: string }>();
const { t, n } = useI18n();
const router = useRouter();
const training = useTraining();

const TASKS: Record<ExerciseId, Component> = {
  build: BuildTask,
  balance: BalanceTask,
  mix: MixTask,
  battery: BatteryTask,
  atom: AtomTask,
  shift: ShiftTask,
  alloy: AlloyTask,
  burn: BurnTask,
  gene: GeneTask,
  breed: BreedTask,
  family: FamilyTask,
  divide: DivideTask,
  web: WebTask,
  match: MatchTask,
  dose: DoseTask,
  culture: CultureTask,
  aim: AimTask,
  wire: WireTask,
  lens: LensTask,
  orbit: OrbitTask,
  date: DateTask,
  float: FloatTask,
  insulate: InsulateTask,
  chip: ChipTask,
};
/** Here a check is an experiment that can be repeated after the task is solved: `exercises.<kind>.run`. */
const RUNS: ExerciseId[] = ['web', 'aim', 'orbit'];
const exercise = computed(() => EXERCISES.find((one) => one.id === id));
const kind = computed({ get: () => exercise.value?.id ?? 'build', set: (chosen) => void router.push(`/exercises/${chosen}`) });
const subject = computed({
  get: () => exercise.value?.subject ?? 'chemistry',
  set: (chosen) => (kind.value = EXERCISES.find((one) => one.subject === chosen)!.id),
});
const subjects = computed(() => SUBJECTS.map((value) => ({ value, label: t(`subjects.${value}`) })));
const kinds = computed(() =>
  EXERCISES.filter((one) => one.subject === subject.value).map((one) => ({ value: one.id, label: t(`topics.exercise.${one.id}`) })),
);
const topic = computed(() => TOPICS.find((one) => one.id === exercise.value?.topic));
const standing = computed(() => training.of(kind.value));
const levels = computed(() => LEVELS.map((level) => ({ value: String(level), label: t(`exercises.level.${level}`) })));

/** The task on the screen; its level stays when the next one is reached. */
const task = ref({ kind: kind.value, level: standing.value.level, seed: Math.floor(Math.random() * 2 ** 31) });
const view = ref<TaskView>();
const verdict = ref<string>();
const hint = ref(false);
const revealed = ref(false);
const busy = ref(false);
const up = ref(false);
const over = computed(() => revealed.value || verdict.value === 'right');

function next() {
  // counting on makes sure that it is another one
  task.value = { kind: kind.value, level: standing.value.level, seed: task.value.seed + 1 };
  verdict.value = undefined;
  hint.value = false;
  revealed.value = false;
  busy.value = false;
  up.value = false;
}
watch(kind, next);
const level = computed({
  get: () => String(task.value.level),
  set: (value) => {
    training.choose(
      kind.value,
      LEVELS.find((one) => String(one) === value)!,
    );
    next();
  },
});

async function check() {
  const asked = task.value;
  const counted = over.value;
  verdict.value = undefined;
  busy.value = true;
  const result = await view.value!.check();
  // someone may have gone on to another task while the ball was flying
  if (asked !== task.value) {
    return;
  }
  busy.value = false;
  verdict.value = result;
  if (result === 'right' && !counted) {
    up.value = training.solve(kind.value);
  }
}
function reveal() {
  revealed.value = true;
  verdict.value = undefined;
  training.giveUp(kind.value);
  view.value!.reveal();
}
</script>

<template>
  <NotFoundPage v-if="!exercise" />
  <article v-else class="flex flex-col gap-6">
    <header class="flex flex-col gap-2">
      <h1 class="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{{ t('topics.exercises.title') }}</h1>
      <p class="max-w-prose text-lg opacity-80">{{ t('topics.exercises.lead') }}</p>
    </header>
    <SlChoice v-model="subject" :label="t('exercises.subject')" :options="subjects" />
    <SlChoice v-model="kind" :label="t('exercises.choose')" :options="kinds" />
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <SlChoice v-model="level" :label="t('exercises.level.label')" :options="levels" />
      <p class="text-sm">
        {{ t('exercises.solved', { count: n(standing.solved) }) }}
        <template v-if="standing.level < LEVELS.length">{{ t('exercises.row', { row: standing.row, all: ROW }) }}</template>
      </p>
    </div>
    <component :is="TASKS[task.kind]" :key="`${task.kind}-${task.seed}`" ref="view" :level="task.level" :seed="task.seed" />
    <div class="flex flex-col items-start gap-4">
      <div class="flex flex-wrap gap-2">
        <SlButton v-if="!over || RUNS.includes(task.kind)" :variant="over ? 'default' : 'primary'" :disabled="busy" @click="check">
          {{ t(RUNS.includes(task.kind) ? `exercises.${task.kind}.run` : 'exercises.check') }}
        </SlButton>
        <SlButton :variant="over ? 'primary' : 'ghost'" @click="next">{{ t(over ? 'exercises.next' : 'exercises.other') }}</SlButton>
        <SlButton v-if="!over" variant="ghost" :aria-expanded="hint" @click="hint = !hint">{{ t('exercises.hint') }}</SlButton>
        <SlButton v-if="!over" variant="ghost" :disabled="busy" @click="reveal">{{ t('exercises.solution') }}</SlButton>
      </div>
      <SlAlert v-if="verdict === 'right'" tone="success">
        <strong>{{ t('exercises.right') }}</strong> {{ up ? t('exercises.up', { level: t(`exercises.level.${standing.level}`) }) : '' }}
      </SlAlert>
      <SlAlert v-else-if="verdict">{{ t(`exercises.${task.kind}.wrong.${verdict}`) }}</SlAlert>
      <SlAlert v-else-if="revealed">{{ t('exercises.shown') }}</SlAlert>
      <p v-if="hint && !over" class="max-w-prose">{{ t(`exercises.${task.kind}.hint.${task.level}`) }}</p>
      <p v-if="topic">
        {{ t('exercises.learn') }}
        <SlButton variant="bare" class="inline font-bold underline" :to="topic.path">{{ t(`topics.${topic.id}.title`) }}</SlButton>
      </p>
    </div>
  </article>
</template>
