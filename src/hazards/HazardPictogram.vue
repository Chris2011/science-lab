<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { type PictogramId, pictogramOf } from './pictograms';

/** One GHS pictogram: the official artwork, fetched when the panel that shows it is drawn. */
const { id, label, size = 56 } = defineProps<{ id: PictogramId; label: string; size?: number }>();

const src = ref<string>();

watchEffect(async () => {
  const wanted = id;
  const url = await pictogramOf(wanted);
  // A newer pictogram may have arrived while this one was loading.
  if (wanted === id) {
    src.value = url;
  }
});
</script>

<template>
  <img v-if="src" :src="src" :width="size" :height="size" :alt="label" :title="label" />
</template>
