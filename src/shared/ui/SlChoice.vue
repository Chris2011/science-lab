<script setup lang="ts" generic="T extends string">
import { useId } from 'vue';
import SlInput from './SlInput.vue';
import type { SelectOption } from './SlSelect.vue';

/** One of a few options, all visible side by side: native radio buttons, so the arrow keys work. `label` names the group. */
const model = defineModel<T>({ required: true });
const { options, label } = defineProps<{ options: SelectOption<T>[]; label: string }>();
const name = useId();
</script>

<template>
  <fieldset class="flex w-fit max-w-full flex-wrap gap-1 rounded-field bg-base-200 p-1 text-base-content">
    <legend class="sr-only">{{ label }}</legend>
    <label
      v-for="option in options"
      :key="option.value"
      class="relative rounded-field px-3 py-1.5 text-sm outline-offset-2 hover:bg-base-300 has-checked:bg-base-content has-checked:text-base-100 has-focus-visible:outline-2 has-focus-visible:outline-primary"
    >
      <SlInput v-model="model" type="radio" class="sr-only" :name="name" :value="option.value" />
      {{ option.label }}
    </label>
  </fieldset>
</template>
