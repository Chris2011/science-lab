<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useTraining } from '@/exercises/progress';
import { SlButton } from '@/shared/ui';
import { EXERCISES, SUBJECTS } from '@/topics/topics';

/** Links to all kinds of exercises with what is solved of them. */
const { t, n } = useI18n();
const training = useTraining();
</script>

<template>
  <section id="exercises" class="flex scroll-mt-4 flex-col gap-4 rounded-box border border-base-300 p-6 sm:p-8">
    <h2 class="text-3xl font-extrabold tracking-tight">{{ t('topics.exercises.title') }}</h2>
    <p class="max-w-prose">{{ t('topics.exercises.lead') }}</p>
    <div v-for="subject in SUBJECTS" :key="subject" class="flex flex-col gap-2">
      <h3 class="font-bold">{{ t(`subjects.${subject}`) }}</h3>
      <ul class="flex flex-wrap gap-2">
        <li v-for="{ id, path } in EXERCISES.filter((one) => one.subject === subject)" :key="id">
          <SlButton :to="path">
            {{ t(`topics.exercise.${id}`) }}
            <span v-if="training.of(id).solved > 0" class="font-normal">{{
              t('topics.exercises.solved', { count: n(training.of(id).solved) })
            }}</span>
          </SlButton>
        </li>
      </ul>
    </div>
  </section>
</template>
