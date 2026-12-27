<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlAlert, SlButton, SlIcon } from '@/shared/ui';
import { useProgress } from './progress';
import { optionsOf, QUESTIONS } from './quiz';

/** Three questions per topic: `<topic>.quiz.q1.{ask,a,b,c,why}` …; option `a` is the right one. */
const { topic } = defineProps<{ topic: string }>();
const { t } = useI18n();
const progress = useProgress();

const solved = computed(() => progress.solved(topic));
/** Whoever comes back goes on with the first open question. */
const firstOpen = Array.from({ length: QUESTIONS }, (_, i) => i).find((i) => !solved.value.includes(i));
const question = ref(firstOpen ?? 0);
const chosen = ref<string>();
const base = computed(() => `${topic}.quiz.q${question.value + 1}`);
const options = computed(() => optionsOf(question.value));

function choose({ id, correct }: { id: string; correct: boolean }) {
  chosen.value = id;
  if (correct) {
    progress.solve(topic, question.value);
  }
}

function next() {
  chosen.value = undefined;
  question.value = (question.value + 1) % QUESTIONS;
}
</script>

<template>
  <section class="flex max-w-2xl flex-col gap-4">
    <h2 class="text-2xl font-bold">{{ t('quiz.title') }}</h2>
    <p class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      <span>{{ t('quiz.question', { number: question + 1, all: QUESTIONS }) }}</span>
      <span v-if="solved.includes(question)" class="flex items-center gap-1"><SlIcon name="check" />{{ t('quiz.solved') }}</span>
    </p>
    <p class="text-lg">{{ t(`${base}.ask`) }}</p>
    <div class="flex flex-col items-start gap-2">
      <SlButton
        v-for="option in options"
        :key="option.id"
        class="h-auto min-h-11 justify-start py-2 text-left font-normal"
        :variant="chosen === option.id ? (option.correct ? 'success' : 'error') : 'outline'"
        :aria-pressed="chosen === option.id"
        @click="choose(option)"
      >
        {{ t(`${base}.${option.id}`) }}
      </SlButton>
    </div>
    <SlAlert v-if="chosen" :tone="chosen === 'a' ? 'success' : 'info'">
      <strong>{{ chosen === 'a' ? t('quiz.right') : t('quiz.wrong') }}</strong> {{ chosen === 'a' ? t(`${base}.why`) : '' }}
      <template #actions>
        <SlButton v-if="chosen === 'a'" size="sm" @click="next">{{ question + 1 < QUESTIONS ? t('quiz.next') : t('quiz.again') }}</SlButton>
      </template>
    </SlAlert>
  </section>
</template>
