<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import { ALPHABET } from './browsing';

/** A row of letters; the ones no substance starts with cannot be picked. */
const letter = defineModel<string>({ required: true });
const { available } = defineProps<{ available: Set<string> }>();
const { t } = useI18n();
</script>

<template>
  <div class="flex flex-wrap gap-1" role="group" :aria-label="t('substances.byLetter')">
    <SlButton size="sm" :variant="letter === 'all' ? 'primary' : 'ghost'" :aria-pressed="letter === 'all'" @click="letter = 'all'">
      {{ t('substances.allLetters') }}
    </SlButton>
    <SlButton
      v-for="one in ALPHABET"
      :key="one"
      size="sm"
      square
      :variant="letter === one ? 'primary' : 'ghost'"
      :disabled="!available.has(one)"
      :aria-pressed="letter === one"
      @click="letter = one"
    >
      {{ one }}
    </SlButton>
  </div>
</template>
