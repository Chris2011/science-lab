<script setup lang="ts">
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import type { Term } from './mixing';

/** One side of an equation: "2 H2O + 2 Na", with the numbers in front big and the ones in the formulas low. */
const { terms } = defineProps<{ terms: Term[] }>();
</script>

<template>
  <template v-for="(term, i) in terms" :key="term.formula">
    <span v-if="i > 0" aria-hidden="true">+</span>
    <span>
      <span v-if="term.amount > 1" class="font-bold">{{ term.amount }}&nbsp;</span><ChemicalFormula :formula="term.formula" />
    </span>
  </template>
</template>
