<script setup lang="ts">
import { computed, useId } from 'vue';
import SlInput from './SlInput.vue';

/** Slider with its visible label and the current value as text (`valueText`, e.g. "20 °C"), which screen readers also get. */
const model = defineModel<number>({ required: true });
const {
  label,
  valueText,
  min = 0,
  max = 100,
  step = 1,
} = defineProps<{ label: string; valueText?: string; min?: number; max?: number; step?: number }>();

const id = useId();
const text = computed(() => valueText ?? String(model.value));
// a range input hands out strings
const value = computed({ get: () => model.value, set: (next: number | string) => (model.value = Number(next)) });
</script>

<template>
  <div class="flex w-full min-w-0 flex-col gap-1.5">
    <div class="flex items-baseline justify-between gap-3 text-sm">
      <label :for="id">{{ label }}</label>
      <output :for="id" class="font-semibold tabular-nums">{{ text }}</output>
    </div>
    <SlInput
      :id="id"
      v-model="value"
      type="range"
      class="range w-full range-primary range-sm"
      :min="min"
      :max="max"
      :step="step"
      :aria-valuetext="text"
    />
  </div>
</template>
