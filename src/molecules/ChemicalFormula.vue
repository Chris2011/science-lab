<script setup lang="ts">
import { computed } from 'vue';

/** "H2O" with the numbers set low, as formulas are written. */
const { formula } = defineProps<{ formula: string }>();
const parts = computed(() => formula.match(/\d+|\D+/g) ?? []);
</script>

<template>
  <span
    ><template v-for="(part, i) in parts" :key="i"
      ><sub v-if="/\d/.test(part)">{{ part }}</sub
      ><template v-else>{{ part }}</template></template
    ></span
  >
</template>
