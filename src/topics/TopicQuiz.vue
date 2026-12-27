<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlAlert, SlButton } from '@/shared/ui';
import { optionsOf } from './quiz';

/** Three questions per topic: `<text>.q1.{ask,a,b,c,why}` …; option `a` is the right one. */
const { text } = defineProps<{ text: string }>();
const { t } = useI18n();

const question = ref(0);
const chosen = ref<string>();
const QUESTIONS = 3;
const base = computed(() => `${text}.q${question.value + 1}`);
const options = computed(() => optionsOf(question.value));

function next() {
  chosen.value = undefined;
  question.value = (question.value + 1) % QUESTIONS;
}
</script>

<template>
  <section class="flex max-w-2xl flex-col gap-4">
    <h2 class="text-2xl font-bold">{{ t('quiz.title') }}</h2>
    <p class="text-lg">{{ t(`${base}.ask`) }}</p>
    <div class="flex flex-col items-start gap-2">
      <SlButton
        v-for="option in options"
        :key="option.id"
        class="h-auto min-h-11 justify-start py-2 text-left font-normal"
        :variant="chosen === option.id ? (option.correct ? 'success' : 'error') : 'outline'"
        :aria-pressed="chosen === option.id"
        @click="chosen = option.id"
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
