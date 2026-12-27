<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlButton, SlIcon } from '@/shared/ui';
import { useProgress } from '@/topics/progress';
import { QUESTIONS } from '@/topics/quiz';
import { type Subject, TOPICS } from '@/topics/topics';

/** One subject on its own colour with links to all its topics and what is solved of their quizzes. */
const { subject } = defineProps<{ subject: Subject }>();
const { t } = useI18n();
const progress = useProgress();
const topics = computed(() =>
  TOPICS.filter((topic) => topic.subject === subject).map((topic) => ({ ...topic, solved: progress.solved(topic.id).length })),
);
const solved = computed(() => topics.value.reduce((sum, topic) => sum + topic.solved, 0));
const COLORS: Record<Subject, string> = { chemistry: 'bg-chemistry', biology: 'bg-biology', physics: 'bg-physics' };
</script>

<template>
  <section
    :id="subject"
    data-theme="science-lab-dark"
    class="scroll-mt-4 rounded-box p-6 text-neutral-content sm:p-8"
    :class="COLORS[subject]"
  >
    <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 class="text-3xl font-extrabold tracking-tight">{{ t(`subjects.${subject}`) }}</h2>
      <p v-if="solved">{{ t('quiz.progress', { solved, all: topics.length * QUESTIONS }) }}</p>
    </div>
    <ul class="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
      <li v-for="topic in topics" :key="topic.id">
        <SlButton :to="topic.path" variant="bare" class="group flex flex-col gap-1">
          <span class="text-xl font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">{{
            t(`topics.${topic.id}.title`)
          }}</span>
          <span class="leading-snug">{{ t(`topics.${topic.id}.lead`) }}</span>
        </SlButton>
        <p v-if="topic.solved" class="mt-1 flex items-center gap-1 text-sm">
          <SlIcon v-if="topic.solved === QUESTIONS" name="check" />{{ t('quiz.progress', { solved: topic.solved, all: QUESTIONS }) }}
        </p>
      </li>
    </ul>
  </section>
</template>
