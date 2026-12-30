<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import MoleculePicture from '@/molecules/MoleculePicture.vue';
import { SlButton } from '@/shared/ui';
import StateBadge from './StateBadge.vue';
import { type Substance, unitOf } from './substances';

const { substances } = defineProps<{ substances: Substance[] }>();
const { t } = useI18n();

/** A crystal cell is turned a bit, or its front layer would hide all others. */
function picture(substance: Substance) {
  const atoms = unitOf(substance);
  return substance.bond === 'molecule'
    ? atoms
    : atoms.map(([symbol, x, y, z]): (typeof atoms)[number] => [
        symbol,
        x * 0.85 + z * 0.5,
        y * 0.92 + z * 0.3 - x * 0.18,
        z * 0.85 - x * 0.5,
      ]);
}
</script>

<template>
  <ul class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
    <li v-for="substance in substances" :key="substance.id">
      <SlButton :to="`/chemistry/inside/${substance.id}`" variant="bare" class="group flex flex-col gap-2 rounded-box">
        <span class="relative aspect-4/3 rounded-box bg-chemistry group-hover:opacity-90">
          <MoleculePicture :atoms="picture(substance)" class="absolute inset-0 size-full p-4" />
        </span>
        <span class="flex flex-wrap items-baseline justify-between gap-x-2">
          <span class="font-bold">{{ t(`substance.${substance.id}.name`) }}</span>
          <ChemicalFormula class="text-sm opacity-80" :formula="substance.formula" />
        </span>
        <StateBadge :substance="substance" />
      </SlButton>
    </li>
  </ul>
</template>
