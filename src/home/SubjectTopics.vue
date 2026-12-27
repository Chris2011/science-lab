<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import { type Subject, TOPICS } from '@/topics/topics';

/** One subject on its own colour with links to all its topics. */
const { subject } = defineProps<{ subject: Subject }>();
const { t } = useI18n();
const topics = TOPICS.filter((topic) => topic.subject === subject);
const COLORS: Record<Subject, string> = { chemistry: 'bg-chemistry', biology: 'bg-biology', physics: 'bg-physics' };
</script>

<template>
  <section
    :id="subject"
    data-theme="science-lab-dark"
    class="scroll-mt-4 rounded-box p-6 text-neutral-content sm:p-8"
    :class="COLORS[subject]"
  >
    <h2 class="text-3xl font-extrabold tracking-tight">{{ t(`subjects.${subject}`) }}</h2>
    <ul class="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
      <li v-for="topic in topics" :key="topic.id">
        <SlButton :to="topic.path" variant="bare" class="group flex flex-col gap-1">
          <span class="text-xl font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">{{
            t(`topics.${topic.id}.title`)
          }}</span>
          <span class="leading-snug">{{ t(`topics.${topic.id}.lead`) }}</span>
        </SlButton>
      </li>
    </ul>
  </section>
</template>
