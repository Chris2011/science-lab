<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import LevelText from './LevelText.vue';
import TopicQuiz from './TopicQuiz.vue';

/**
 * The frame of every topic: title, the thing to play with (default slot), the explanation and three questions.
 * The feature registers its texts below `<topic>`: `explain.<level>` and `quiz`.
 */
const { topic } = defineProps<{ topic: string }>();
const { t } = useI18n();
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
    </section>
    <TopicQuiz :text="`${topic}.quiz`" />
  </article>
</template>
