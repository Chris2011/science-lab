<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlButton, SlIcon } from '@/shared/ui';
import { useProgress } from '@/topics/progress';
import { QUESTIONS } from '@/topics/quiz';

/** Link to a topic or path with its lead and what is solved of its quiz. */
const { id, path } = defineProps<{ id: string; path: string }>();
const { t } = useI18n();
const progress = useProgress();
const solved = computed(() => progress.solved(id).length);
</script>

<template>
  <div>
    <SlButton :to="path" variant="bare" class="group flex flex-col gap-1">
      <span class="text-xl font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">{{
        t(`topics.${id}.title`)
      }}</span>
      <span class="leading-snug">{{ t(`topics.${id}.lead`) }}</span>
    </SlButton>
    <p v-if="solved" class="mt-1 flex items-center gap-1 text-sm">
      <SlIcon v-if="solved === QUESTIONS" name="check" />{{ t('quiz.progress', { solved, all: QUESTIONS }) }}
    </p>
  </div>
</template>
