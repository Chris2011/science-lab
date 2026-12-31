<script setup lang="ts">
import SlButton from './SlButton.vue';

/**
 * A row of letters to filter a long list by. `available` says which ones lead anywhere; the rest cannot be
 * picked. The value 'all' stands for no filter. Texts come in as props, as everywhere in this library.
 */
const letter = defineModel<string>({ required: true });
const { letters, available, label, allLabel } = defineProps<{
  letters: readonly string[];
  available: ReadonlySet<string>;
  label: string;
  allLabel: string;
}>();
</script>

<template>
  <div class="flex flex-wrap gap-1" role="group" :aria-label="label">
    <SlButton size="sm" :variant="letter === 'all' ? 'primary' : 'ghost'" :aria-pressed="letter === 'all'" @click="letter = 'all'">
      {{ allLabel }}
    </SlButton>
    <SlButton
      v-for="one in letters"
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
