<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import LevelText from './LevelText.vue';
import TopicQuiz from './TopicQuiz.vue';
import { PATHS } from './topics';

/**
 * The frame of every topic: title, the thing to play with (default slot), the explanation, the paths through it and three questions.
 * The feature registers its texts below `<topic>`: `explain.<level>` and `quiz`.
 */
const { topic } = defineProps<{ topic: string }>();
const { t } = useI18n();
const paths = computed(() => PATHS.filter(({ topics }) => topics.includes(topic)));
</script>

<template>
  <article class="flex flex-col gap-8">
    <header class="flex flex-col gap-2">
      <h1 class="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{{ t(`topics.${topic}.title`) }}</h1>
      <p class="max-w-prose text-lg opacity-80">{{ t(`topics.${topic}.lead`) }}</p>
    </header>
    <slot />
    <section class="flex flex-col gap-3">
      <h2 class="text-2xl font-bold">{{ t('topics.why') }}</h2>
      <LevelText class="text-lg" :text="`${topic}.explain`" />
      <p v-for="{ id, path } in paths" :key="id">
        {{ t('topics.onPath') }}
        <SlButton variant="bare" class="inline font-bold underline" :to="path">{{ t(`topics.${id}.title`) }}</SlButton>
      </p>
    </section>
    <TopicQuiz :topic="topic" />
  </article>
</template>
