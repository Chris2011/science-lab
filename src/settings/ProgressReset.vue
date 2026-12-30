<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { ref } from 'vue';
import { SlAlert, SlButton, SlDialog } from '@/shared/ui';
import { clearProgress, hasProgress } from './storage';

/** Asks before it clears the quiz answers and the exercise levels. Settings and the language stay. */
const { t } = useI18n();
const asking = ref(false);
const done = ref(false);
const anything = ref(hasProgress(localStorage));

function clear() {
  clearProgress(localStorage);
  asking.value = false;
  done.value = true;
  anything.value = false;
  // the stores read the storage once, so the page is loaded again to show the empty state
  setTimeout(() => location.reload(), 600);
}
</script>

<template>
  <section class="flex flex-col items-start gap-3">
    <h2 class="text-2xl font-bold">{{ t('settings.progress.title') }}</h2>
    <p class="max-w-prose">{{ t('settings.progress.lead') }}</p>
    <SlButton variant="outline" :disabled="!anything" @click="asking = true">{{ t('settings.progress.clear') }}</SlButton>
    <p v-if="!anything && !done" class="text-sm opacity-80">{{ t('settings.progress.nothing') }}</p>
    <SlAlert v-if="done" tone="success">{{ t('settings.progress.done') }}</SlAlert>
    <SlDialog v-model:open="asking" :label="t('settings.progress.title')" :close-label="t('settings.progress.keep')">
      <div class="flex flex-col gap-4 p-6">
        <h3 class="text-xl font-bold">{{ t('settings.progress.sure') }}</h3>
        <p>{{ t('settings.progress.warning') }}</p>
        <div class="flex flex-wrap gap-2">
          <SlButton variant="error" @click="clear">{{ t('settings.progress.clear') }}</SlButton>
          <SlButton variant="ghost" @click="asking = false">{{ t('settings.progress.keep') }}</SlButton>
        </div>
      </div>
    </SlDialog>
  </section>
</template>
